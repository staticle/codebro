import { entryName } from '../driver';
import type { HarnessCase } from './protocol';

/** A diagnostic reported by the Roslyn compiler inside the C# runtime. */
interface CSharpDiagnostic {
  id?: string;
  message: string;
  severity?: string;
  line?: number;
  column?: number;
}

/** The JSON payload returned by the runtime's `RunCode` host method. */
export interface CSharpRunResult {
  success: boolean;
  output?: string;
  errors?: CSharpDiagnostic[];
}

/** One per-case record printed by the generated C# harness. */
export interface CSharpCaseRecord {
  caseId?: string;
  ok?: boolean;
  actual?: string;
  error?: string;
  stack?: string;
  stderr?: string;
}

interface CSharpHarnessInput {
  code: string;
  functionName: string;
  cases: HarnessCase[];
}

/** Parsed console output of one compiled program: harness records plus user stdout. */
interface CSharpOutput {
  records: CSharpCaseRecord[];
  stdout: string;
}

const CSHARP_RESULT_MARKER = '__CODEBRO_RESULT__';

const CSHARP_USINGS = `using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Reflection;
using System.Text;
using System.Text.Json;
using System.Threading.Tasks;`;

/** LeetCode's node classes, for problems that declare ListNode/TreeNode parameters. */
const CSHARP_LIST_NODE = String.raw`
public class ListNode
{
    public int val;
    public ListNode next;
    public ListNode(int val = 0, ListNode next = null)
    {
        this.val = val;
        this.next = next;
    }
}
`;

const CSHARP_TREE_NODE = String.raw`
public class TreeNode
{
    public int val;
    public TreeNode left;
    public TreeNode right;
    public TreeNode(int val = 0, TreeNode left = null, TreeNode right = null)
    {
        this.val = val;
        this.left = left;
        this.right = right;
    }
}
`;

/** Node classes the user's code does not already declare. */
function nodeSource(code: string): string {
  const listNode = /\bclass\s+ListNode\b/.test(code) ? '' : CSHARP_LIST_NODE;
  const treeNode = /\bclass\s+TreeNode\b/.test(code) ? '' : CSHARP_TREE_NODE;
  return `${listNode}${treeNode}`;
}

/**
 * The driver appended after the user's code. It compiles together with it, so
 * it is one C# program with a single entry point: `Main` finds the problem
 * function by reflection, converts the JSON case arguments to the declared
 * parameter types, calls it once per case and prints one marker line with the
 * result, the captured stderr and the thrown exception (if any). User stdout is
 * left on the runtime's own output stream so partial output survives a crash.
 *
 * Every case runs in the same process, so the payload carries all of them. A
 * case that throws is caught and reported on its own line and the loop moves
 * on; only a crash the runtime cannot contain (a stack overflow) ends the run
 * early, which is why the verify pipeline repairs the cases that never
 * reported instead of trusting the chunk to be all-or-nothing.
 */
const CSHARP_HARNESS = String.raw`
public static class __CodebroHarness
{
    private const string Marker = "__CODEBRO_RESULT__";
    private const string FunctionName = __CODEBRO_FUNCTION__;
    private const string PayloadBase64 = "__CODEBRO_PAYLOAD__";

    public static void Main()
    {
        var payload = Encoding.UTF8.GetString(Convert.FromBase64String(PayloadBase64));
        using var document = JsonDocument.Parse(payload);
        foreach (var entry in document.RootElement.EnumerateArray())
        {
            __CodebroRunCase(entry);
        }
    }

    private static void __CodebroRunCase(JsonElement entry)
    {
        var caseId = entry.GetProperty("caseId").GetString() ?? string.Empty;
        var args = entry.GetProperty("args");

        var record = new Dictionary<string, object?>();
        record["caseId"] = caseId;

        var stderr = new StringWriter();
        var originalError = Console.Error;
        Console.SetError(stderr);
        try
        {
            record["actual"] = __CodebroToJson(__CodebroInvoke(args));
            record["ok"] = true;
        }
        catch (TargetInvocationException ex) when (ex.InnerException is not null)
        {
            record["ok"] = false;
            record["error"] = ex.InnerException.GetType().Name + ": " + ex.InnerException.Message;
            record["stack"] = ex.InnerException.ToString();
        }
        catch (Exception ex)
        {
            record["ok"] = false;
            record["error"] = ex.GetType().Name + ": " + ex.Message;
            record["stack"] = ex.ToString();
        }
        finally
        {
            Console.SetError(originalError);
        }
        record["stderr"] = stderr.ToString();
        Console.Out.WriteLine(Marker + JsonSerializer.Serialize(record));
        Console.Out.Flush();
    }

    private static MethodInfo __CodebroFindMethod()
    {
        var assembly = typeof(__CodebroHarness).Assembly;
        var types = assembly.GetTypes()
            .Where(type => type != typeof(__CodebroHarness))
            .OrderBy(type => type.Name == "Solution" ? 0 : 1);
        var fallback = new List<MethodInfo>();
        foreach (var type in types)
        {
            foreach (var method in type.GetMethods(BindingFlags.Public | BindingFlags.NonPublic | BindingFlags.Instance | BindingFlags.Static))
            {
                if (method.Name == FunctionName) return method;
                if (string.Equals(method.Name, FunctionName, StringComparison.OrdinalIgnoreCase)) fallback.Add(method);
            }
        }
        if (fallback.Count > 0) return fallback[0];
        throw new InvalidOperationException("Could not find '" + FunctionName + "' in your code. Define it as a method of a class such as Solution.");
    }

    private static object? __CodebroInvoke(JsonElement args)
    {
        var method = __CodebroFindMethod();
        var target = method.IsStatic ? null : Activator.CreateInstance(method.DeclaringType!);
        var parameters = method.GetParameters();
        var values = new object?[parameters.Length];
        var count = args.ValueKind == JsonValueKind.Array ? args.GetArrayLength() : 0;
        for (var index = 0; index < parameters.Length; index++)
        {
            values[index] = index < count ? __CodebroConvert(args[index], parameters[index].ParameterType) : null;
        }
        return __CodebroUnwrap(method.Invoke(target, values));
    }

    private static object? __CodebroUnwrap(object? value)
    {
        if (value is Task task)
        {
            task.GetAwaiter().GetResult();
            return task.GetType().GetProperty("Result")?.GetValue(task);
        }
        return value;
    }

    private static object? __CodebroConvert(JsonElement element, Type targetType)
    {
        var type = Nullable.GetUnderlyingType(targetType) ?? targetType;
        if (element.ValueKind == JsonValueKind.Null) return null;
        if (type == typeof(JsonElement)) return element.Clone();
        if (type == typeof(object)) return __CodebroNatural(element);
        if (type == typeof(ListNode)) return __CodebroListNode(element);
        if (type == typeof(TreeNode)) return __CodebroTreeNode(element);
        if (type == typeof(string)) return element.GetString();
        if (type == typeof(int)) return element.GetInt32();
        if (type == typeof(long)) return element.GetInt64();
        if (type == typeof(double)) return element.GetDouble();
        if (type == typeof(float)) return element.GetSingle();
        if (type == typeof(decimal)) return element.GetDecimal();
        if (type == typeof(bool)) return element.GetBoolean();
        if (type == typeof(char)) return element.GetString() is { Length: > 0 } text ? text[0] : '\0';
        if (type.IsEnum) return Enum.Parse(type, element.GetRawText().Trim('"'));
        return JsonSerializer.Deserialize(element.GetRawText(), type);
    }

    private static ListNode __CodebroListNode(JsonElement element)
    {
        if (element.ValueKind == JsonValueKind.Array)
        {
            ListNode head = null;
            for (var index = element.GetArrayLength() - 1; index >= 0; index--)
            {
                head = new ListNode(element[index].GetInt32(), head);
            }
            return head;
        }
        if (element.ValueKind != JsonValueKind.Object) return null;
        var node = new ListNode(element.GetProperty("val").GetInt32());
        if (element.TryGetProperty("next", out var next)) node.next = __CodebroListNode(next);
        return node;
    }

    private static TreeNode __CodebroTreeNode(JsonElement element)
    {
        if (element.ValueKind == JsonValueKind.Array)
        {
            if (element.GetArrayLength() == 0 || element[0].ValueKind == JsonValueKind.Null) return null;
            var root = new TreeNode(element[0].GetInt32());
            var queue = new List<TreeNode> { root };
            var head = 0;
            var index = 1;
            while (head < queue.Count && index < element.GetArrayLength())
            {
                var node = queue[head++]!;
                if (index < element.GetArrayLength())
                {
                    var value = element[index++];
                    if (value.ValueKind != JsonValueKind.Null)
                    {
                        node.left = new TreeNode(value.GetInt32());
                        queue.Add(node.left);
                    }
                }
                if (index < element.GetArrayLength())
                {
                    var value = element[index++];
                    if (value.ValueKind != JsonValueKind.Null)
                    {
                        node.right = new TreeNode(value.GetInt32());
                        queue.Add(node.right);
                    }
                }
            }
            return root;
        }
        if (element.ValueKind != JsonValueKind.Object) return null;
        var treeNode = new TreeNode(element.GetProperty("val").GetInt32());
        if (element.TryGetProperty("left", out var left)) treeNode.left = __CodebroTreeNode(left);
        if (element.TryGetProperty("right", out var right)) treeNode.right = __CodebroTreeNode(right);
        return treeNode;
    }

    private static object? __CodebroNatural(JsonElement element)
    {
        switch (element.ValueKind)
        {
            case JsonValueKind.Array: return __CodebroNaturalArray(element);
            case JsonValueKind.Object: return element.EnumerateObject().ToDictionary(property => property.Name, property => __CodebroNatural(property.Value));
            case JsonValueKind.String: return element.GetString();
            case JsonValueKind.Number:
                if (element.TryGetInt32(out var intValue)) return intValue;
                if (element.TryGetInt64(out var longValue)) return longValue;
                return element.GetDouble();
            case JsonValueKind.True: return true;
            case JsonValueKind.False: return false;
            default: return null;
        }
    }

    private static object __CodebroNaturalArray(JsonElement element)
    {
        var items = element.EnumerateArray().Select(__CodebroNatural).ToList();
        if (items.Count > 0 && items.All(item => item is int)) return items.Cast<int>().ToArray();
        if (items.Count > 0 && items.All(item => item is int || item is double)) return items.Select(item => Convert.ToDouble(item)).ToArray();
        if (items.Count > 0 && items.All(item => item is string)) return items.Cast<string>().ToArray();
        return items.ToArray();
    }

    private static string __CodebroToJson(object? value)
    {
        if (value is ListNode head) return JsonSerializer.Serialize(__CodebroListNodeValues(head));
        if (value is TreeNode root) return JsonSerializer.Serialize(__CodebroTreeNodeValues(root));
        try
        {
            return JsonSerializer.Serialize(value, value?.GetType() ?? typeof(object));
        }
        catch (Exception)
        {
            return JsonSerializer.Serialize(value?.ToString());
        }
    }

    private static List<int> __CodebroListNodeValues(ListNode head)
    {
        var values = new List<int>();
        var seen = new HashSet<ListNode>();
        for (var node = head; node is not null && seen.Add(node); node = node.next) values.Add(node.val);
        return values;
    }

    private static List<int?> __CodebroTreeNodeValues(TreeNode root)
    {
        var values = new List<int?>();
        var queue = new List<TreeNode> { root };
        for (var head = 0; head < queue.Count; head++)
        {
            var node = queue[head];
            if (node is null)
            {
                values.Add(null);
                continue;
            }
            values.Add(node.val);
            queue.Add(node.left);
            queue.Add(node.right);
        }
        while (values.Count > 0 && values[values.Count - 1] is null) values.RemoveAt(values.Count - 1);
        return values;
    }
}
`;

/** A JSON string literal is also a valid C# string literal for our payloads. */
function csharpString(value: string): string {
  return JSON.stringify(value);
}

/** Base64 of the UTF-8 bytes, decoded by the C# harness with `Convert.FromBase64String`. */
function base64Utf8(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

/** User code plus the reflective judge harness, as one compilable C# program. */
export function buildCSharpHarness({ code, functionName, cases }: CSharpHarnessInput): string {
  const entry = entryName('csharp', functionName);
  const payload = base64Utf8(
    JSON.stringify(cases.map((testCase) => ({ caseId: testCase.caseId, args: testCase.args }))),
  );
  const harness = CSHARP_HARNESS.replace('__CODEBRO_FUNCTION__', csharpString(entry)).replace(
    '__CODEBRO_PAYLOAD__',
    payload,
  );
  return `${CSHARP_USINGS}\n\n${nodeSource(code)}\n\n${code}\n\n${harness}`;
}

function parseMarkerLine(line: string): { text: string; record: CSharpCaseRecord } | null {
  const index = line.indexOf(CSHARP_RESULT_MARKER);
  if (index < 0) return null;
  try {
    const record = JSON.parse(line.slice(index + CSHARP_RESULT_MARKER.length)) as CSharpCaseRecord;
    return { text: line.slice(0, index), record };
  } catch {
    return null;
  }
}

/**
 * Splits the runtime output into harness records and user stdout. A marker may
 * share a line with stdout written without a trailing newline, so it is located
 * inside the line rather than only at its start.
 */
export function parseCSharpOutput(output: string | undefined): CSharpOutput {
  const records: CSharpCaseRecord[] = [];
  const text: string[] = [];
  for (const line of (output ?? '').split('\n')) {
    const parsed = parseMarkerLine(line);
    if (!parsed) {
      text.push(line);
      continue;
    }
    records.push(parsed.record);
    if (parsed.text) text.push(parsed.text);
  }
  while (text.length > 0 && text[text.length - 1] === '') text.pop();
  return { records, stdout: text.join('\n') };
}

function errorDiagnostics(result: CSharpRunResult): CSharpDiagnostic[] {
  return (result.errors ?? []).filter((diagnostic) => diagnostic.severity !== 'Warning');
}

/** Roslyn compile errors carry `CS####` ids; runtime exceptions carry type names. */
export function isCompileFailure(result: CSharpRunResult): boolean {
  const errors = errorDiagnostics(result);
  return !result.success && errors.length > 0 && errors.every((error) => /^CS\d+$/.test(error.id ?? ''));
}

/** Human-readable compiler diagnostics for the `compileError` message. */
export function compileMessage(result: CSharpRunResult): string {
  return errorDiagnostics(result)
    .map((error) => {
      const where = error.line ? ` (line ${error.line}${error.column ? `:${error.column}` : ''})` : '';
      return `${error.id ? `${error.id}: ` : ''}${error.message}${where}`;
    })
    .join('\n');
}

/** Message for a case that produced no harness record (crash, exit, ...). */
export function runtimeMessage(result: CSharpRunResult): string {
  const errors = errorDiagnostics(result);
  if (!errors.length) return 'The program exited before reporting this case.';
  return errors.map((error) => `${error.id ? `${error.id}: ` : ''}${error.message}`).join('\n');
}
