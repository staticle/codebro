/**
 * The C# half of the wasm debug backend.
 *
 * The runtime executes whatever `RunCode` compiles, so the debugger is driven
 * by two generated programs:
 *
 * 1. **compile** - reflects over the Roslyn assemblies already loaded in the
 *    runtime, compiles the document under debug *with a portable PDB*, loads it
 *    with `Assembly.Load(pe, pdb)` and records it in `__CodebroDebugState`.
 *    Loading runs no user code; the debugger agent now knows real method names,
 *    local names and sequence points for the document.
 * 2. **run** - finds the loaded assembly and invokes its entry point.
 *
 * `__CodebroDebugState` also exposes `CompileEval`: while stopped, the backend
 * hands it an expression plus the stopped frame's parameter/local types, and it
 * compiles a small static `Eval` method that the backend then invokes through
 * MDBG with the live values.
 */

/** A C# string literal; JSON escaping is a subset of C#'s. */
function csharpString(value: string): string {
  return JSON.stringify(value);
}

/** Shared state and the eval compiler, appended to both generated programs. */
const STATE = String.raw`
public static class __CodebroDebugState
{
    public static Assembly Inner;
    public static byte[] Pe;
    public static string Path = "";

    // Compiles an expression against the stopped frame's values. The request is
    // JSON: { expression, parameters: [{ type, name }] }. Returns the generated
    // type name, or a "__CODEBRO_ERROR__" line with the compiler diagnostics.
    public static string CompileEval(string requestJson)
    {
        try
        {
            var request = JsonDocument.Parse(requestJson).RootElement;
            var expression = request.GetProperty("expression").GetString() ?? "";
            var typeName = "__CodebroEval_" + Guid.NewGuid().ToString("N");
            var source = new StringBuilder();
            source.Append("public static class ").Append(typeName).Append(" { public static object Eval(");
            var first = true;
            foreach (var parameter in request.GetProperty("parameters").EnumerateArray())
            {
                if (!first) source.Append(", ");
                first = false;
                source.Append(parameter.GetProperty("type").GetString()).Append(" @")
                    .Append(parameter.GetProperty("name").GetString());
            }
            source.Append(") { return (object)(").Append(expression).Append("); } }");
            byte[] pe;
            byte[] pdb;
            var error = __CodebroCompile(source.ToString(), Path + ".eval.cs", false, true, out pe, out pdb);
            if (error != null) return "__CODEBRO_ERROR__" + error;
            Assembly.Load(pe);
            return typeName;
        }
        catch (Exception ex)
        {
            return "__CODEBRO_ERROR__" + ex;
        }
    }

    // Compiles source with the same reference set the runner uses, optionally
    // with a portable PDB and a reference to the document assembly.
    public static string __CodebroCompile(string source, string path, bool withPdb, bool referenceInner, out byte[] pe, out byte[] pdb)
    {
        pe = null;
        pdb = null;
        try
        {
            var ca = Assembly.Load("Microsoft.CodeAnalysis");
            var cs = Assembly.Load("Microsoft.CodeAnalysis.CSharp");
            var treeType = ca.GetType("Microsoft.CodeAnalysis.SyntaxTree");
            var refType = ca.GetType("Microsoft.CodeAnalysis.MetadataReference");
            var cscTreeType = cs.GetType("Microsoft.CodeAnalysis.CSharp.CSharpSyntaxTree");
            var parse = cscTreeType.GetMethods(BindingFlags.Public | BindingFlags.Static)
                .First(m => m.Name == "ParseText" && m.GetParameters().Length == 5 && m.GetParameters()[0].ParameterType == typeof(string));
            var parseArgs = new object[5];
            parseArgs[0] = source;
            parseArgs[1] = null;              // CSharpParseOptions
            parseArgs[2] = path;              // the DAP source path, recorded in the PDB
            parseArgs[3] = Encoding.UTF8;     // required to emit a PDB for the tree
            parseArgs[4] = Type.Missing;      // CancellationToken
            var tree = parse.Invoke(null, parseArgs);

            var runner = AppDomain.CurrentDomain.GetAssemblies().First(a => a.GetType("ReferenceAssemblies") != null);
            var all = (IEnumerable)runner.GetType("ReferenceAssemblies").GetProperty("All").GetValue(null);
            var references = new List<object>();
            foreach (var reference in all) references.Add(reference);
            if (referenceInner && Pe != null)
            {
                var createFromImage = refType.GetMethods(BindingFlags.Public | BindingFlags.Static)
                    .First(m => m.Name == "CreateFromImage" && m.GetParameters().Length >= 1 && m.GetParameters()[0].ParameterType.IsAssignableFrom(typeof(byte[])));
                var imageArgs = new object[createFromImage.GetParameters().Length];
                for (var index = 0; index < imageArgs.Length; index++) imageArgs[index] = Type.Missing;
                imageArgs[0] = Pe;
                references.Add(createFromImage.Invoke(null, imageArgs));
            }
            var referenceArray = Array.CreateInstance(refType, references.Count);
            for (var index = 0; index < references.Count; index++) referenceArray.SetValue(references[index], index);
            var treeArray = Array.CreateInstance(treeType, 1);
            treeArray.SetValue(tree, 0);

            var compType = cs.GetType("Microsoft.CodeAnalysis.CSharp.CSharpCompilation");
            var outputKindType = ca.GetType("Microsoft.CodeAnalysis.OutputKind");
            var optionsType = cs.GetType("Microsoft.CodeAnalysis.CSharp.CSharpCompilationOptions");
            var optionsCtor = optionsType.GetConstructors()
                .First(c => c.GetParameters().Length > 0 && c.GetParameters()[0].ParameterType == outputKindType);
            var ctorArgs = new object[optionsCtor.GetParameters().Length];
            for (var index = 0; index < ctorArgs.Length; index++) ctorArgs[index] = Type.Missing;
            ctorArgs[0] = Enum.Parse(outputKindType, "DynamicallyLinkedLibrary");
            var options = optionsCtor.Invoke(ctorArgs);

            var create = compType.GetMethods(BindingFlags.Public | BindingFlags.Static)
                .First(m => m.Name == "Create" && m.GetParameters().Length == 4
                    && m.GetParameters()[1].ParameterType.IsGenericType
                    && m.GetParameters()[1].ParameterType.GetGenericArguments()[0] == treeType);
            var compilation = create.Invoke(null, new object[] { "Codebro_" + Guid.NewGuid().ToString("N"), treeArray, referenceArray, options });

            var emit = compType.GetMethods(BindingFlags.Public | BindingFlags.Instance)
                .First(m => m.Name == "Emit" && m.GetParameters().Length > 1
                    && m.GetParameters()[0].ParameterType == typeof(Stream)
                    && m.GetParameters()[1].ParameterType == typeof(Stream));
            var peStream = new MemoryStream();
            var pdbStream = withPdb ? new MemoryStream() : null;
            var parameters = emit.GetParameters();
            var emitArgs = new object[parameters.Length];
            for (var index = 0; index < emitArgs.Length; index++)
                emitArgs[index] = parameters[index].ParameterType.IsValueType ? Activator.CreateInstance(parameters[index].ParameterType) : null;
            emitArgs[0] = peStream;
            emitArgs[1] = pdbStream;
            for (var index = 0; index < parameters.Length; index++)
            {
                if (parameters[index].Name != "options") continue;
                var emitOptionsType = ca.GetType("Microsoft.CodeAnalysis.Emit.EmitOptions");
                var formatType = ca.GetType("Microsoft.CodeAnalysis.Emit.DebugInformationFormat");
                var format = Enum.Parse(formatType, "PortablePdb");
                var emitOptionsCtor = emitOptionsType.GetConstructors().OrderBy(c => c.GetParameters().Length).First();
                var emitOptionsArgs = new object[emitOptionsCtor.GetParameters().Length];
                for (var option = 0; option < emitOptionsArgs.Length; option++)
                {
                    var parameter = emitOptionsCtor.GetParameters()[option];
                    emitOptionsArgs[option] = parameter.Name == "debugInformationFormat" ? format
                        : parameter.ParameterType.IsValueType ? Activator.CreateInstance(parameter.ParameterType) : null;
                }
                emitArgs[index] = emitOptionsCtor.Invoke(emitOptionsArgs);
            }
            var emitResult = emit.Invoke(compilation, emitArgs);
            if (!(bool)emitResult.GetType().GetProperty("Success").GetValue(emitResult))
            {
                var diagnostics = new StringBuilder();
                foreach (var diagnostic in (IEnumerable)emitResult.GetType().GetProperty("Diagnostics").GetValue(emitResult))
                    diagnostics.AppendLine(diagnostic.ToString());
                return diagnostics.ToString();
            }
            pe = peStream.ToArray();
            if (pdbStream != null) pdb = pdbStream.ToArray();
            return null;
        }
        catch (Exception ex)
        {
            return ex.ToString();
        }
    }
}
`;

const USINGS = String.raw`using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Reflection;
using System.Text;
using System.Text.Json;`;

/**
 * Program that compiles the document with a PDB and loads it. Its console
 * output lists one `__CODEBRO_TYPE__` line per loaded type so the backend can
 * resolve source breakpoints through `VM_GET_TYPES`.
 */
export function compileWrapperSource(options: { code: string; file: string }): string {
  return `${USINGS}

${STATE}

public class Solution
{
    public static void Main()
    {
        try
        {
            byte[] pe;
            byte[] pdb;
            var error = __CodebroDebugState.__CodebroCompile(${csharpString(options.code)}, ${csharpString(options.file)}, true, false, out pe, out pdb);
            if (error != null)
            {
                Console.WriteLine("__CODEBRO_ERROR__" + error);
                return;
            }
            __CodebroDebugState.Pe = pe;
            __CodebroDebugState.Path = ${csharpString(options.file)};
            var assembly = Assembly.Load(pe, pdb);
            __CodebroDebugState.Inner = assembly;
            Type[] types;
            try
            {
                types = assembly.GetTypes();
            }
            catch (ReflectionTypeLoadException loadError)
            {
                types = loadError.Types.Where(type => type != null).ToArray();
            }
            foreach (var type in types) Console.WriteLine("__CODEBRO_TYPE__" + type.FullName);
            Console.Out.Flush();
        }
        catch (Exception ex)
        {
            Console.WriteLine("__CODEBRO_ERROR__" + ex);
        }
    }
}
`;
}

/**
 * Program that warms the compile path without loading anything: it compiles a
 * throwaway document with the same Roslyn machinery the compile wrapper uses
 * and discards the result. Its classes are renamed so they cannot collide with
 * the session's `__CodebroDebugState` or with document type names.
 */
export function warmupWrapperSource(): string {
  const state = STATE.replaceAll('__CodebroDebugState', '__CodebroWarmupState');
  return `${USINGS}

${state}

public class __CodebroWarmupSolution
{
    public static void Main()
    {
        try
        {
            byte[] pe;
            byte[] pdb;
            __CodebroWarmupState.__CodebroCompile("public class __CodebroWarmupDocument { public static int Warm = 1; }", "/__codebro_warmup.cs", true, false, out pe, out pdb);
        }
        catch (Exception)
        {
            // Prewarm is best effort; a session compiles its own document.
        }
    }
}
`;
}

/**
 * Program that invokes the loaded document's entry point. It is a second
 * `RunCode` call so the backend can set MDBG breakpoints after the PDB is
 * loaded but before any user code runs.
 */
export function runWrapperSource(options: { stopOnEntry: boolean }): string {
  return `using System;
using System.Linq;
using System.Reflection;

public class Solution
{
    public static void Main()
    {
        try
        {
            Type state = null;
            foreach (var assembly in AppDomain.CurrentDomain.GetAssemblies())
            {
                state = assembly.GetType("__CodebroDebugState");
                if (state != null) break;
            }
            if (state == null)
            {
                Console.WriteLine("__CODEBRO_ERROR__ The debug wrapper state is not loaded.");
                return;
            }
            var inner = (Assembly)state.GetField("Inner").GetValue(null);
            if (inner == null)
            {
                Console.WriteLine("__CODEBRO_ERROR__ The debugged assembly is not loaded.");
                return;
            }
            if (${options.stopOnEntry ? 'true' : 'false'}) System.Diagnostics.Debugger.Break();
            var entry = __CodebroFindEntry(inner);
            if (entry == null)
            {
                Console.WriteLine("__CODEBRO_ERROR__ No entry point found in the debugged program.");
                return;
            }
            var parameters = entry.GetParameters();
            var args = parameters.Length == 0 ? null : new object[] { new string[0] };
            var target = entry.IsStatic ? null : Activator.CreateInstance(entry.DeclaringType);
            entry.Invoke(target, args);
        }
        catch (TargetInvocationException ex)
        {
            Console.WriteLine("__CODEBRO_ERROR__" + (ex.InnerException ?? ex));
        }
        catch (Exception ex)
        {
            Console.WriteLine("__CODEBRO_ERROR__" + ex);
        }
    }

    // The document the dock debugs carries the harness (or the user's own Main);
    // EntryPoint is the fallback for top-level statements.
    static MethodInfo __CodebroFindEntry(Assembly assembly)
    {
        Type[] types;
        try { types = assembly.GetTypes(); }
        catch (ReflectionTypeLoadException loadError) { types = loadError.Types.Where(type => type != null).ToArray(); }
        var ordered = types.OrderBy(type => type.FullName == "__CodebroHarness" ? 0 : type.Name == "Solution" ? 1 : 2);
        foreach (var type in ordered)
        {
            foreach (var method in type.GetMethods(BindingFlags.Public | BindingFlags.NonPublic | BindingFlags.Instance | BindingFlags.Static))
            {
                if (method.Name == "Main" && method.GetParameters().Length <= 1) return method;
            }
        }
        return assembly.EntryPoint;
    }
}
`;
}
