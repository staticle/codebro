/**
 * The fixed C# analyzer the LSP worker runs through the .NET wasm runtime.
 *
 * The runtime compiles this program with its own Roslyn (the one it already
 * ships), so the document under analysis arrives as JSON on stdin and is only
 * ever parsed/compiled in memory - it is never executed. The wrapper reaches
 * Roslyn by reflection because `refs.zip` has no CodeAnalysis assemblies to
 * reference at compile time; the APIs it touches are the ones verified against
 * the pinned 4.14.0 assemblies (`SemanticModel.LookupSymbols`,
 * `GetSymbolInfo`, `GetTypeInfo`, `Compilation.GetDiagnostics`, `Locations`).
 *
 * One request per run: `{kind, code, uri, position?}` in, one
 * `__CODEBRO_LSP__{json}` line out. Positions are LSP-style 0-based
 * line/character; the reply carries line spans or offsets the worker maps back.
 */
export const ANALYZER_MARKER = '__CODEBRO_LSP__';

export const ANALYZER_SOURCE = String.raw`
using System;
using System.Collections;
using System.Collections.Generic;
using System.Linq;
using System.Reflection;
using System.Text;
using System.Text.Json;

public static class CodebroLsp
{
    const string Marker = "__CODEBRO_LSP__";
    const BindingFlags Flags = BindingFlags.Public | BindingFlags.Instance | BindingFlags.Static | BindingFlags.FlattenHierarchy;

    static Assembly _codeAnalysis;
    static Assembly _csharp;
    static object _references;
    static Type _treeType;
    static Type _referenceType;
    static Type _csharpTreeType;
    static Type _compilationType;
    static Type _optionsType;
    static Type _outputKindType;

    public static void Main()
    {
        string reply;
        try
        {
            using (var request = JsonDocument.Parse(Console.In.ReadToEnd()))
            {
                reply = Handle(request.RootElement);
            }
        }
        catch (Exception exception)
        {
            reply = Error(exception.ToString());
        }
        Console.WriteLine(Marker + reply);
        Console.Out.Flush();
    }

    static void EnsureRuntime()
    {
        if (_codeAnalysis != null) return;
        _codeAnalysis = Assembly.Load("Microsoft.CodeAnalysis");
        _csharp = Assembly.Load("Microsoft.CodeAnalysis.CSharp");
        var runner = AppDomain.CurrentDomain.GetAssemblies().First(assembly => assembly.GetType("ReferenceAssemblies") != null);
        _references = runner.GetType("ReferenceAssemblies").GetProperty("All").GetValue(null);
        _treeType = _codeAnalysis.GetType("Microsoft.CodeAnalysis.SyntaxTree");
        _referenceType = _codeAnalysis.GetType("Microsoft.CodeAnalysis.MetadataReference");
        _csharpTreeType = _csharp.GetType("Microsoft.CodeAnalysis.CSharp.CSharpSyntaxTree");
        _compilationType = _csharp.GetType("Microsoft.CodeAnalysis.CSharp.CSharpCompilation");
        _optionsType = _csharp.GetType("Microsoft.CodeAnalysis.CSharp.CSharpCompilationOptions");
        _outputKindType = _codeAnalysis.GetType("Microsoft.CodeAnalysis.OutputKind");
    }

    static string Handle(JsonElement request)
    {
        EnsureRuntime();
        var kind = GetString(request, "kind");
        var code = GetString(request, "code");
        var uri = GetString(request, "uri");
        if (uri.Length == 0) uri = "file:///work/solution.cs";
        var tree = Parse(code, uri);
        var compilation = Compile(tree);
        if (kind == "diagnostics") return Diagnostics(compilation);
        var model = Invoke(compilation, "GetSemanticModel", tree);
        var offset = Offset(code, request);
        if (kind == "completion") return Completion(tree, model, offset);
        if (kind == "hover") return Hover(tree, model, offset, code);
        if (kind == "definition") return Definition(tree, model, offset);
        return Error("Unknown request kind: " + kind);
    }

    static object Parse(string code, string path)
    {
        var parse = _csharpTreeType.GetMethods(BindingFlags.Public | BindingFlags.Static)
            .First(method => method.Name == "ParseText" && method.GetParameters().Length == 5 && method.GetParameters()[0].ParameterType == typeof(string));
        return parse.Invoke(null, new object[] { code, null, path, Encoding.UTF8, Type.Missing });
    }

    static object Compile(object tree)
    {
        var trees = Array.CreateInstance(_treeType, 1);
        trees.SetValue(tree, 0);
        var references = new List<object>();
        foreach (var reference in (IEnumerable)_references) references.Add(reference);
        var referenceArray = Array.CreateInstance(_referenceType, references.Count);
        for (var index = 0; index < references.Count; index++) referenceArray.SetValue(references[index], index);

        var constructor = _optionsType.GetConstructors()
            .First(candidate => candidate.GetParameters().Length > 0 && candidate.GetParameters()[0].ParameterType == _outputKindType);
        var arguments = new object[constructor.GetParameters().Length];
        for (var index = 0; index < arguments.Length; index++) arguments[index] = Type.Missing;
        arguments[0] = Enum.Parse(_outputKindType, "DynamicallyLinkedLibrary");
        var options = WithConcurrentBuildOff(constructor.Invoke(arguments));

        var create = _compilationType.GetMethods(BindingFlags.Public | BindingFlags.Static)
            .First(method => method.Name == "Create" && method.GetParameters().Length == 4
                && method.GetParameters()[1].ParameterType.IsGenericType
                && method.GetParameters()[1].ParameterType.GetGenericArguments()[0] == _treeType);
        return create.Invoke(null, new object[] { "CodebroLsp_" + Guid.NewGuid().ToString("N"), trees, referenceArray, options });
    }

    // wasm is single-threaded; the app turns the concurrent build off too.
    static object WithConcurrentBuildOff(object options)
    {
        try
        {
            var method = _optionsType.GetMethods(Flags)
                .FirstOrDefault(candidate => candidate.Name == "WithConcurrentBuild" && candidate.GetParameters().Length == 1);
            return method == null ? options : method.Invoke(options, new object[] { false });
        }
        catch
        {
            return options;
        }
    }

    static string Diagnostics(object compilation)
    {
        var entries = new List<KeyValuePair<int, string>>();
        foreach (var diagnostic in (IEnumerable)Invoke(compilation, "GetDiagnostics"))
        {
            var location = Prop(diagnostic, "Location");
            if (Prop(location, "Kind").ToString() != "SourceFile") continue;
            var severity = Severity(Prop(diagnostic, "Severity").ToString());
            // Hidden diagnostics (unnecessary usings, ...) are noise in the editor.
            if (severity == 4) continue;
            var span = Invoke(location, "GetLineSpan");
            var start = Prop(span, "StartLinePosition");
            var end = Prop(span, "EndLinePosition");
            var line = (int)Prop(start, "Line");
            var character = (int)Prop(start, "Character");
            entries.Add(new KeyValuePair<int, string>(
                line * 100000 + character,
                "{\"line\":" + line
                    + ",\"character\":" + character
                    + ",\"endLine\":" + (int)Prop(end, "Line")
                    + ",\"endCharacter\":" + (int)Prop(end, "Character")
                    + ",\"severity\":" + severity
                    + ",\"code\":" + JsonSerializer.Serialize((string)Prop(diagnostic, "Id"))
                    + ",\"message\":" + JsonSerializer.Serialize((string)Invoke(diagnostic, "GetMessage"))
                    + "}"));
        }
        return "{\"kind\":\"diagnostics\",\"diagnostics\":[" + string.Join(",", entries.OrderBy(entry => entry.Key).Select(entry => entry.Value)) + "]}";
    }

    static int Severity(string severity)
    {
        if (severity == "Error") return 1;
        if (severity == "Warning") return 2;
        if (severity == "Info") return 3;
        return 4;
    }

    static string Completion(object tree, object model, int offset)
    {
        var container = ReceiverContainer(tree, model, offset);
        IEnumerable symbols;
        if (container != null)
        {
            try { symbols = (IEnumerable)Invoke(model, "LookupSymbols", offset, container); }
            catch { symbols = (IEnumerable)Invoke(model, "LookupSymbols", offset); }
        }
        else
        {
            symbols = (IEnumerable)Invoke(model, "LookupSymbols", offset);
        }
        var items = new List<string>();
        var seen = new HashSet<string>();
        foreach (var symbol in symbols)
        {
            var name = NameOf(symbol);
            if (string.IsNullOrEmpty(name) || !seen.Add(name)) continue;
            var kind = SymbolKind(symbol);
            if (kind == 0) continue;
            items.Add("{\"label\":" + JsonSerializer.Serialize(name)
                + ",\"kind\":" + kind
                + ",\"detail\":" + JsonSerializer.Serialize(Display(symbol))
                + "}");
            if (items.Count >= 1000) break;
        }
        return "{\"kind\":\"completion\",\"items\":[" + string.Join(",", items) + "]}";
    }

    // The receiver of a member access (x., new List<int>()., Math.) as the
    // container LookupSymbols takes: its type, or the symbol itself for a namespace.
    static object ReceiverContainer(object tree, object model, int offset)
    {
        var root = Invoke(tree, "GetRoot");
        var token = Invoke(root, "FindToken", Math.Max(offset - 1, 0));
        object node = Prop(token, "Parent");
        for (var depth = 0; node != null && depth < 8; depth++)
        {
            var name = node.GetType().Name;
            if (name == "MemberAccessExpressionSyntax" || name == "ConditionalAccessExpressionSyntax")
            {
                var expression = Prop(node, "Expression");
                var symbol = Prop(Invoke(model, "GetSymbolInfo", expression), "Symbol");
                if (symbol == null) return null;
                var type = Prop(Invoke(model, "GetTypeInfo", expression), "Type");
                return type ?? symbol;
            }
            if (name.EndsWith("StatementSyntax") || name.EndsWith("DeclarationSyntax")) break;
            node = Prop(node, "Parent");
        }
        return null;
    }

    static int SymbolKind(object symbol)
    {
        switch (Prop(symbol, "Kind").ToString())
        {
            case "NamedType": return TypeKind(symbol) == "Struct" ? 22 : 7;
            case "Method": return 2;
            case "Property": return 10;
            case "Field": return 5;
            case "Event": return 5;
            case "Local": return 6;
            case "Parameter": return 6;
            case "RangeVariable": return 6;
            case "Namespace": return 9;
            case "Label": return 6;
            case "TypeParameter": return 7;
            default: return 0;
        }
    }

    static string TypeKind(object symbol)
    {
        try { return Prop(symbol, "TypeKind").ToString(); }
        catch { return ""; }
    }

    static string Hover(object tree, object model, int offset, string code)
    {
        var root = Invoke(tree, "GetRoot");
        var token = Invoke(root, "FindToken", offset);
        var symbol = SymbolAt(model, token);
        if (symbol == null) return "{\"kind\":\"hover\",\"contents\":null}";
        var span = Prop(token, "Span");
        var start = (int)Prop(span, "Start");
        var end = (int)Prop(span, "End");
        int startLine, startCharacter, endLine, endCharacter;
        LineAndColumn(code, start, out startLine, out startCharacter);
        LineAndColumn(code, end, out endLine, out endCharacter);
        return "{\"kind\":\"hover\",\"contents\":" + JsonSerializer.Serialize(Display(symbol))
            + ",\"symbolKind\":" + JsonSerializer.Serialize(Prop(symbol, "Kind").ToString())
            + ",\"startLine\":" + startLine
            + ",\"startCharacter\":" + startCharacter
            + ",\"endLine\":" + endLine
            + ",\"endCharacter\":" + endCharacter
            + "}";
    }

    static void LineAndColumn(string code, int offset, out int line, out int character)
    {
        line = 0;
        character = 0;
        for (var index = 0; index < offset && index < code.Length; index++)
        {
            if (code[index] == '\n') { line++; character = 0; }
            else character++;
        }
    }

    static object SymbolAt(object model, object token)
    {
        object node = Prop(token, "Parent");
        for (var depth = 0; node != null && depth < 6; depth++)
        {
            try
            {
                var symbol = Prop(Invoke(model, "GetSymbolInfo", node), "Symbol");
                if (symbol != null) return symbol;
            }
            catch { }
            try
            {
                var type = Prop(Invoke(model, "GetTypeInfo", node), "Type");
                if (type != null) return type;
            }
            catch { }
            node = Prop(node, "Parent");
        }
        return null;
    }

    static string Definition(object tree, object model, int offset)
    {
        var root = Invoke(tree, "GetRoot");
        var token = Invoke(root, "FindToken", offset);
        var symbol = SymbolAt(model, token);
        if (symbol == null) return "{\"kind\":\"definition\",\"locations\":[]}";
        var locations = new List<string>();
        foreach (var location in (IEnumerable)Prop(symbol, "Locations"))
        {
            if (Prop(location, "Kind").ToString() != "SourceFile") continue;
            var span = Invoke(location, "GetLineSpan");
            var start = Prop(span, "StartLinePosition");
            var end = Prop(span, "EndLinePosition");
            locations.Add("{\"uri\":" + JsonSerializer.Serialize((string)Prop(span, "Path"))
                + ",\"startLine\":" + (int)Prop(start, "Line")
                + ",\"startCharacter\":" + (int)Prop(start, "Character")
                + ",\"endLine\":" + (int)Prop(end, "Line")
                + ",\"endCharacter\":" + (int)Prop(end, "Character")
                + "}");
        }
        return "{\"kind\":\"definition\",\"locations\":[" + string.Join(",", locations) + "]}";
    }

    static string Display(object symbol)
    {
        try
        {
            var text = Invoke(symbol, "ToDisplayString") as string;
            if (!string.IsNullOrEmpty(text)) return text;
        }
        catch { }
        try { return symbol.ToString(); }
        catch { return ""; }
    }

    static string NameOf(object symbol)
    {
        try { return (string)Prop(symbol, "Name"); }
        catch { return symbol == null ? "" : symbol.ToString(); }
    }

    static int Offset(string code, JsonElement request)
    {
        var line = 0;
        var character = 0;
        if (request.TryGetProperty("position", out var position))
        {
            if (position.TryGetProperty("line", out var lineValue)) line = lineValue.GetInt32();
            if (position.TryGetProperty("character", out var characterValue)) character = characterValue.GetInt32();
        }
        var offset = 0;
        var current = 0;
        while (current < line && offset < code.Length)
        {
            if (code[offset] == '\n') current++;
            offset++;
        }
        return Math.Min(code.Length, offset + Math.Max(character, 0));
    }

    static string GetString(JsonElement element, string name)
    {
        return element.TryGetProperty(name, out var value) && value.ValueKind == JsonValueKind.String ? value.GetString() : "";
    }

    static string Error(string message)
    {
        return "{\"kind\":\"error\",\"message\":" + JsonSerializer.Serialize(message) + "}";
    }

    static object Prop(object target, string name)
    {
        var type = target as Type ?? target.GetType();
        var property = type.GetProperty(name, Flags);
        if (property == null)
        {
            foreach (var contract in type.GetInterfaces())
            {
                property = contract.GetProperty(name);
                if (property != null) break;
            }
        }
        if (property == null) throw new MissingMemberException(type.FullName + "." + name);
        return property.GetValue(target is Type ? null : target);
    }

    static object Invoke(object target, string name, params object[] arguments)
    {
        var type = target as Type ?? target.GetType();
        foreach (var method in type.GetMethods(Flags).Where(candidate => candidate.Name == name && candidate.GetParameters().Length >= arguments.Length))
        {
            var fitted = Fit(method, arguments);
            if (fitted != null) return method.Invoke(target is Type ? null : target, fitted);
        }
        foreach (var contract in type.GetInterfaces())
        {
            foreach (var method in contract.GetMethods().Where(candidate => candidate.Name == name && candidate.GetParameters().Length >= arguments.Length))
            {
                var fitted = Fit(method, arguments);
                if (fitted != null) return method.Invoke(target, fitted);
            }
        }
        throw new MissingMethodException(type.FullName + "." + name + "/" + arguments.Length);
    }

    static object[] Fit(MethodInfo method, object[] arguments)
    {
        var parameters = method.GetParameters();
        if (arguments.Length > parameters.Length) return null;
        var full = new object[parameters.Length];
        for (var index = 0; index < parameters.Length; index++)
        {
            if (index < arguments.Length)
            {
                full[index] = arguments[index];
                if (arguments[index] == null)
                {
                    if (parameters[index].ParameterType.IsValueType && Nullable.GetUnderlyingType(parameters[index].ParameterType) == null) return null;
                }
                else if (!parameters[index].ParameterType.IsInstanceOfType(arguments[index])) return null;
            }
            else
            {
                if (!parameters[index].IsOptional) return null;
                full[index] = Type.Missing;
            }
        }
        return full;
    }
}
`;
