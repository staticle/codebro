import { entryName, escapeRegExp, listNodeArray, splitTopLevel, treeNodeArray } from '../driver';
import type { HarnessCase } from './protocol';

interface SwiftHarnessInput {
  code: string;
  functionName: string;
  cases: HarnessCase[];
}

/** LeetCode's node classes, for problems that declare ListNode/TreeNode parameters. */
const SWIFT_LIST_NODE = String.raw`
public class ListNode {
    public var val: Int
    public var next: ListNode?
    public init() { self.val = 0; self.next = nil }
    public init(_ val: Int) { self.val = val; self.next = nil }
    public init(_ val: Int, _ next: ListNode?) { self.val = val; self.next = next }
}
`;

const SWIFT_TREE_NODE = String.raw`
public class TreeNode {
    public var val: Int
    public var left: TreeNode?
    public var right: TreeNode?
    public init() { self.val = 0; self.left = nil; self.right = nil }
    public init(_ val: Int) { self.val = val; self.left = nil; self.right = nil }
    public init(_ val: Int, _ left: TreeNode?, _ right: TreeNode?) { self.val = val; self.left = left; self.right = right }
}
`;

/** Node classes the user's code does not already declare. */
function nodeSource(code: string): string {
  const listNode = /\bclass\s+ListNode\b/.test(code) ? '' : SWIFT_LIST_NODE;
  const treeNode = /\bclass\s+TreeNode\b/.test(code) ? '' : SWIFT_TREE_NODE;
  return `${listNode}${treeNode}`;
}

/**
 * Source of the driver appended after the user's Swift code. It calls the
 * problem function once per case with Swift literals generated from the parsed
 * arguments (Swift infers the concrete types from the call site), prints a
 * `__CODEBRO_CASE__` marker before each case and a `__CODEBRO_RESULT__<json>`
 * line after it, and serializes the return value to JSON.
 *
 * The shipped sysroot has no Foundation module, so the harness does not
 * import it: a solution that needs it carries its own import and gets the
 * toolchain's clear "no such module" error.
 */
export function buildSwiftHarness({ code, functionName, cases }: SwiftHarnessInput): string {
  const entry = entryName('swift', functionName);
  const target = usesSolutionType(code) ? 'Solution().' : '';
  const params = signatureParams(code, entry);
  const lines = cases.map((testCase) => caseLines(testCase, callExpression(target, entry, params, testCase.args)));
  return [code, nodeSource(code), SWIFT_HELPERS, ...lines].join('\n');
}

/** One parameter of the user's declaration: its call label and declared type. */
interface SwiftParam {
  label: string | null;
  type: string;
}

function usesSolutionType(code: string): boolean {
  return /\b(?:class|struct|enum|actor)\s+Solution\b/.test(code);
}

function callExpression(target: string, functionName: string, params: SwiftParam[], args: unknown[]): string {
  const rendered = args.map((arg, index) => {
    const param = params[index];
    const literal = swiftTypedLiteral(param?.type ?? '', arg);
    return param?.label ? `${param.label}: ${literal}` : literal;
  });
  return `${target}${functionName}(${rendered.join(', ')})`;
}

/** A literal for the declared type: node types build their classes, arrays recurse. */
function swiftTypedLiteral(type: string, value: unknown): string {
  const compact = type.replace(/\s+/g, '');
  if (compact === 'ListNode' || compact === 'ListNode?') {
    return `__codebroListNode(${swiftLiteral(listNodeArray(value))})`;
  }
  if (compact === 'TreeNode' || compact === 'TreeNode?') {
    return `__codebroTreeNode(${swiftLiteral(treeNodeArray(value))})`;
  }
  if (compact.startsWith('[') && compact.endsWith(']') && /ListNode|TreeNode/.test(compact)) {
    const element = compact.slice(1, -1);
    const items = Array.isArray(value) ? value : [];
    return `[${items.map((item) => swiftTypedLiteral(element, item)).join(', ')}]`;
  }
  return swiftLiteral(value);
}

function caseLines(testCase: HarnessCase, call: string): string {
  const id = swiftStringLiteral(testCase.caseId);
  return `print("__CODEBRO_CASE__" + ${id})
do {
    let __codebroValue = try ${call}
    print("__CODEBRO_RESULT__" + __codebroResult(${id}, true, __codebroJSON(__codebroValue), nil))
} catch {
    print("__CODEBRO_RESULT__" + __codebroResult(${id}, false, nil, String(describing: error)))
}`;
}

/* ------------------------------ Signature labels ------------------------------ */


/** Parameter list of the first declaration of `functionName`, if any. */
function findParameterList(code: string, functionName: string): string | null {
  const pattern = new RegExp(`func\\s+${escapeRegExp(functionName)}\\s*\\(([^)]*)\\)`);
  return pattern.exec(code)?.[1] ?? null;
}

/**
 * Parameters of the user's declaration: `_ nums: [Int]` is positional,
 * `nums: [Int]` and `for nums: [Int]` are labelled. Returns an empty list when
 * no declaration is found.
 */
function signatureParams(code: string, functionName: string): SwiftParam[] {
  const params = findParameterList(code, functionName);
  if (params === null || !params.trim()) return [];
  return splitTopLevel(params, ',').map(paramOf);
}

function paramOf(parameter: string): SwiftParam {
  const parts = splitTopLevel(parameter, ':');
  const head = parts[0]?.trim() ?? '';
  const type = parts.slice(1).join(':').trim();
  const tokens = head.split(/\s+/).filter(Boolean);
  const label = !tokens.length || tokens[0] === '_' ? null : tokens[0];
  return { label, type };
}

/* ------------------------------- Swift literals ------------------------------- */

/** A Swift string literal for arbitrary text. */
function swiftStringLiteral(value: string): string {
  let out = '"';
  for (const char of value) {
    out += escapeChar(char);
  }
  return `${out}"`;
}

function escapeChar(char: string): string {
  const escapes: Record<string, string> = { '\\': '\\\\', '"': '\\"', '\n': '\\n', '\r': '\\r', '\t': '\\t' };
  if (escapes[char]) return escapes[char];
  const code = char.codePointAt(0) ?? 0;
  return code < 0x20 ? `\\u{${code.toString(16)}}` : char;
}

/**
 * A Swift literal for a parsed JSON value. Swift's type inference at the call
 * site picks the concrete type (e.g. `[2, 7]` becomes `[Int]` or `[Double]`).
 */
function swiftLiteral(value: unknown): string {
  if (value === null || value === undefined) return 'nil';
  if (typeof value === 'string') return swiftStringLiteral(value);
  if (typeof value === 'boolean') return value ? 'true' : 'false';
  if (typeof value === 'number') return swiftNumberLiteral(value);
  if (Array.isArray(value)) return `[${value.map(swiftLiteral).join(', ')}]`;
  if (typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>);
    return `[${entries.map(([key, entry]) => `${swiftStringLiteral(key)}: ${swiftLiteral(entry)}`).join(', ')}]`;
  }
  return 'nil';
}

function swiftNumberLiteral(value: number): string {
  if (!Number.isFinite(value)) return '0';
  if (Number.isInteger(value)) return value.toFixed(0);
  return String(value);
}

/* -------------------------------- Swift helpers -------------------------------- */

const SWIFT_HELPERS = String.raw`
func __codebroHex4(_ value: UInt32) -> String {
    let digits = Array("0123456789abcdef".unicodeScalars)
    var result = ""
    var remaining = value
    for _ in 0..<4 {
        result = String(digits[Int(remaining % 16)]) + result
        remaining /= 16
    }
    return result
}

func __codebroJSONString(_ value: String) -> String {
    var result = "\""
    for scalar in value.unicodeScalars {
        if scalar == "\"" {
            result += "\\\""
        } else if scalar == "\\" {
            result += "\\\\"
        } else if scalar == "\n" {
            result += "\\n"
        } else if scalar == "\r" {
            result += "\\r"
        } else if scalar == "\t" {
            result += "\\t"
        } else if scalar.value < 0x20 {
            result += "\\u" + __codebroHex4(scalar.value)
        } else {
            result.unicodeScalars.append(scalar)
        }
    }
    return result + "\""
}

func __codebroJSONNumber(_ value: Double) -> String {
    if value.isNaN || value.isInfinite { return __codebroJSONString(String(value)) }
    if value == value.rounded() && abs(value) < 1e15 { return String(Int64(value)) }
    return String(value)
}

func __codebroListNode(_ values: [Int]) -> ListNode? {
    var head: ListNode? = nil
    for value in values.reversed() {
        head = ListNode(value, head)
    }
    return head
}

func __codebroTreeNode(_ values: [Int?]) -> TreeNode? {
    guard let first = values.first, let rootValue = first else { return nil }
    let root = TreeNode(rootValue)
    var queue: [TreeNode] = [root]
    var head = 0
    var index = 1
    while head < queue.count && index < values.count {
        let node = queue[head]
        head += 1
        if index < values.count {
            if let value = values[index] {
                node.left = TreeNode(value)
                queue.append(node.left!)
            }
            index += 1
        }
        if index < values.count {
            if let value = values[index] {
                node.right = TreeNode(value)
                queue.append(node.right!)
            }
            index += 1
        }
    }
    return root
}

func __codebroListNodeJson(_ head: ListNode?) -> String {
    var values: [String] = []
    var seen = Set<ObjectIdentifier>()
    var node = head
    while let current = node, !seen.contains(ObjectIdentifier(current)) {
        seen.insert(ObjectIdentifier(current))
        values.append(String(current.val))
        node = current.next
    }
    return "[" + values.joined(separator: ",") + "]"
}

func __codebroTreeNodeJson(_ root: TreeNode?) -> String {
    var values: [String] = []
    var queue: [TreeNode?] = [root]
    var head = 0
    while head < queue.count {
        let node = queue[head]
        head += 1
        guard let node = node else {
            values.append("null")
            continue
        }
        values.append(String(node.val))
        queue.append(node.left)
        queue.append(node.right)
    }
    while let last = values.last, last == "null" {
        values.removeLast()
    }
    return "[" + values.joined(separator: ",") + "]"
}

func __codebroJSON(_ value: Any) -> String {
    let mirror = Mirror(reflecting: value)
    switch mirror.displayStyle {
    case .optional:
        guard let child = mirror.children.first else { return "null" }
        return __codebroJSON(child.value)
    case .collection, .set:
        return "[" + mirror.children.map { __codebroJSON($0.value) }.joined(separator: ",") + "]"
    case .tuple:
        if mirror.children.isEmpty { return "null" }
        return "[" + mirror.children.map { __codebroJSON($0.value) }.joined(separator: ",") + "]"
    case .dictionary:
        let pairs = mirror.children.map { child -> String in
            let entry = Array(Mirror(reflecting: child.value).children)
            let key = entry.first.map { __codebroJSON($0.value) } ?? "null"
            let item = entry.count > 1 ? __codebroJSON(entry[1].value) : "null"
            return key + ":" + item
        }
        return "{" + pairs.joined(separator: ",") + "}"
    default:
        break
    }
    if let node = value as? ListNode { return __codebroListNodeJson(node) }
    if let node = value as? TreeNode { return __codebroTreeNodeJson(node) }
    if let text = value as? String { return __codebroJSONString(text) }
    if let character = value as? Character { return __codebroJSONString(String(character)) }
    if let flag = value as? Bool { return flag ? "true" : "false" }
    // On Linux Int64 is not Int, so a long argument would otherwise fall
    // through to the string branch and answer quoted.
    if let number = value as? Int64 { return String(number) }
    if let number = value as? UInt64 { return String(number) }
    if let number = value as? Int { return String(number) }
    if let number = value as? Double { return __codebroJSONNumber(number) }
    if let number = value as? Float { return __codebroJSONNumber(Double(number)) }
    return __codebroJSONString(String(describing: value))
}

func __codebroResult(_ caseId: String, _ ok: Bool, _ actual: String?, _ error: String?) -> String {
    var fields = ["\"caseId\":" + __codebroJSONString(caseId), "\"ok\":" + (ok ? "true" : "false")]
    if let actual = actual { fields.append("\"actual\":" + __codebroJSONString(actual)) }
    if let error = error { fields.append("\"error\":" + __codebroJSONString(error)) }
    return "{" + fields.joined(separator: ",") + "}"
}`;
