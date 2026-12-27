/**
 * SDK echo solutions: one per language, generated from the driver spec.
 *
 * Every problem here declares `returns: 'string'` and an `sdkEcho` entry point.
 * A solution serializes its own parameters into compact JSON text, so comparing
 * its output with the SDK's `parseCaseArgs` result proves that the language's
 * hidden driver decoded every argument to the exact shape the SDK specifies -
 * scalars, nested arrays, dynamic values and LeetCode's node shapes.
 *
 * The browser suite (`e2e/sdk-conformance.spec.ts`) and the Docker shim
 * (`scripts/sdk-conformance-docker.ts`) share these fixtures, which keeps the
 * browser VMs and the solution verifier on one contract.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseCaseArgs, caseValue } from '../../src/engine/driver/cases';
import { functionTemplate } from '../../src/engine/driver/templates';
import type { DriverSpec, ParamSpec, ValueType } from '../../src/engine/driver/types';
import type { LanguageId, Problem, TestCase } from '../../src/types';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const ALL_TYPES = JSON.parse(readFileSync(path.join(ROOT, 'e2e/fixtures/all-types.json'), 'utf8')) as {
  problems: Problem[];
};

/** The fixture problems with an echo entry point and a string return type. */
export const ECHO_PROBLEMS: Problem[] = ALL_TYPES.problems.map((problem) => ({
  ...problem,
  slug: `echo-${problem.slug}`,
  functionName: 'sdkEcho',
  returns: 'string',
}));

/**
 * A shape override: either the value the driver answers, or a function of the
 * SDK's value that spells it the way the driver spells it. Overrides run per
 * case, so a char's code unit tracks the case's own character.
 */
type ShapeOverride = unknown | ((value: unknown) => unknown);

/** go's `char` is a byte: JSON has no character, so a byte is its code unit. */
const BYTE = (value: unknown): number => (value as string).charCodeAt(0);
/** go marshals `[]byte` as base64: a char array is the UTF-8 bytes it holds. */
const BASE64_CHARS = (chars: unknown): string =>
  Buffer.from((chars as string[]).join(''), 'utf8').toString('base64');
/**
 * The record a language's echo solution answers: the SDK's parsed arguments in
 * that language's own representation of the same values. A language that cannot
 * model a shape (a byte with no char, a JSON object with no map) spells it the
 * way its driver spells it, so the comparison stays on the contract and not on
 * each language's accident of syntax.
 */
const LANGUAGE_SHAPES: Partial<Record<LanguageId, Record<string, Record<string, ShapeOverride>>>> = {
  // C, C++ and Rust have no dynamic value: their drivers pass the JSON text.
  c: {
    'dynamic-params': { payload: JSON.stringify, options: JSON.stringify },
  },
  cpp: {
    'dynamic-params': { payload: JSON.stringify, options: JSON.stringify },
  },
  rust: {
    'dynamic-params': { payload: JSON.stringify, options: JSON.stringify },
  },
  go: {
    'scalar-params': { marker: BYTE },
    'array-params': { letters: BASE64_CHARS },
    'deep-arrays': { board: (rows: unknown) => (rows as unknown[][]).map(BASE64_CHARS) },
  },
  // Java's driver passes `any` as a null `Object`; the JSON text is the shape.
  java: { 'dynamic-params': { payload: null } },
  // The Kotlin body normalizes a Char to its code unit, so the record is the
  // code unit on every target.
  kotlin: {
    'scalar-params': { marker: BYTE },
    'array-params': { letters: (chars: unknown) => (chars as unknown[]).map(BYTE) },
    'deep-arrays': {
      board: (rows: unknown) => (rows as unknown[][]).map((row) => row.map(BYTE)),
    },
  },
};

/** The record a language's echo solution answers, in its own value shapes. */
export function expectedEchoRecord(
  problem: Problem,
  testCase: TestCase,
  language?: LanguageId,
): Record<string, unknown> {
  const args = parseCaseArgs(problem, testCase);
  const record = Object.fromEntries(
    problem.params.map((param, index) => [param.name, caseValue(param.type as ValueType, args[index])]),
  );
  const shapes = (language ? LANGUAGE_SHAPES[language] : undefined)?.[problem.slug.replace(/^echo-/, '')];
  if (!shapes) return record;
  const shaped: Record<string, unknown> = { ...record };
  for (const [key, shape] of Object.entries(shapes)) {
    shaped[key] = typeof shape === 'function' ? shape(record[key]) : shape;
  }
  return shaped;
}

interface EchoPlan {
  /** Top-level helper declarations emitted before the entry point. */
  prelude?: string | ((params: ParamSpec[]) => string);
  /** The entry point's body, returning the compact JSON text of its parameters. */
  body(params: ParamSpec[]): string;
  /** Optional replacement on the starter's function header (return type). */
  header?: (header: string) => string;
  /**
   * Where helpers belong, when not at the top of the file: inside the solution's
   * class or object, its Elixir module, or - for C and Erlang - beside the
   * generated program's own declarations.
   */
  placement?: 'top' | 'class' | 'module' | 'object' | 'erlang' | 'c' | 'python';
}

const NAME_LIST = (params: ParamSpec[]): string => JSON.stringify(params.map((param) => param.name));
const TYPE_LIST = (params: ParamSpec[]): string => JSON.stringify(params.map((param) => param.type));
const CAPITALIZE = (name: string): string => `${name.charAt(0).toUpperCase()}${name.slice(1)}`;
const PARAMS = (params: ParamSpec[]): string => params.map((param) => param.name).join(', ');
const INITIALIZER = (items: string[]): string => `{${items.join(', ')}}`;

/** One `name`/`value` pair per parameter, joined into a list literal. */
const pairs = (params: ParamSpec[], field: (param: ParamSpec) => string): string =>
  params.map(field).join(', ');

/** Shared JSON string escaping helper in the Java-family languages. */
const JAVA_QUOTE = `
  static String __cbq(String s) {
    StringBuilder out = new StringBuilder("\\"");
    for (int i = 0; i < s.length(); i++) {
      char c = s.charAt(i);
      if (c == '"' || c == '\\\\') out.append('\\\\').append(c);
      else if (c == '\\n') out.append("\\\\n");
      else if (c == '\\r') out.append("\\\\r");
      else if (c == '\\t') out.append("\\\\t");
      else if (c < 32) out.append(String.format("\\\\u%04x", (int) c));
      else out.append(c);
    }
    return out.append('"').toString();
  }
`;

const JAVA_VAL = `
  static String __cbListJson(ListNode head) {
    StringBuilder out = new StringBuilder("[");
    Set<ListNode> seen = new HashSet<>();
    for (ListNode n = head; n != null && seen.add(n); n = n.next) {
      if (out.length() > 1) out.append(',');
      out.append(n.val);
    }
    return out.append(']').toString();
  }

  static String __cbTreeJson(TreeNode root) {
    List<String> values = new ArrayList<>();
    List<TreeNode> queue = new ArrayList<>();
    queue.add(root);
    for (int head = 0; head < queue.size(); head++) {
      TreeNode n = queue.get(head);
      if (n == null) { values.add("null"); continue; }
      values.add(String.valueOf(n.val));
      queue.add(n.left);
      queue.add(n.right);
    }
    while (!values.isEmpty() && values.get(values.size() - 1).equals("null")) values.remove(values.size() - 1);
    return "[" + String.join(",", values) + "]";
  }

  static String __cbVal(Object value) {
    if (value == null) return "null";
    if (value instanceof ListNode) return __cbListJson((ListNode) value);
    if (value instanceof TreeNode) return __cbTreeJson((TreeNode) value);
    if (value instanceof Boolean || value instanceof Number) return value.toString();
    if (value instanceof Character) return __cbq(String.valueOf(value));
    if (value instanceof String) return __cbq((String) value);
    if (value instanceof int[]) {
      int[] items = (int[]) value;
      StringBuilder out = new StringBuilder("[");
      for (int i = 0; i < items.length; i++) out.append(i == 0 ? "" : ",").append(items[i]);
      return out.append(']').toString();
    }
    if (value instanceof long[]) {
      long[] items = (long[]) value;
      StringBuilder out = new StringBuilder("[");
      for (int i = 0; i < items.length; i++) out.append(i == 0 ? "" : ",").append(items[i]);
      return out.append(']').toString();
    }
    if (value instanceof double[]) {
      double[] items = (double[]) value;
      StringBuilder out = new StringBuilder("[");
      for (int i = 0; i < items.length; i++) out.append(i == 0 ? "" : ",").append(items[i]);
      return out.append(']').toString();
    }
    if (value instanceof boolean[]) {
      boolean[] items = (boolean[]) value;
      StringBuilder out = new StringBuilder("[");
      for (int i = 0; i < items.length; i++) out.append(i == 0 ? "" : ",").append(items[i]);
      return out.append(']').toString();
    }
    if (value instanceof char[]) {
      char[] items = (char[]) value;
      StringBuilder out = new StringBuilder("[");
      for (int i = 0; i < items.length; i++) out.append(i == 0 ? "" : ",").append(__cbq(String.valueOf(items[i])));
      return out.append(']').toString();
    }
    if (value instanceof Object[]) {
      Object[] items = (Object[]) value;
      StringBuilder out = new StringBuilder("[");
      for (int i = 0; i < items.length; i++) out.append(i == 0 ? "" : ",").append(__cbVal(items[i]));
      return out.append(']').toString();
    }
    if (value instanceof Iterable) {
      StringBuilder out = new StringBuilder("[");
      boolean first = true;
      for (Object item : (Iterable<?>) value) {
        if (!first) out.append(',');
        first = false;
        out.append(__cbVal(item));
      }
      return out.append(']').toString();
    }
    if (value instanceof Map) {
      StringBuilder out = new StringBuilder("{");
      boolean first = true;
      for (Map.Entry<?, ?> entry : ((Map<?, ?>) value).entrySet()) {
        if (!first) out.append(',');
        first = false;
        out.append(__cbq(String.valueOf(entry.getKey()))).append(':').append(__cbVal(entry.getValue()));
      }
      return out.append('}').toString();
    }
    return __cbq(String.valueOf(value));
  }

  static String __cbEcho(Object[] values, String[] names) {
    StringBuilder out = new StringBuilder("{");
    for (int i = 0; i < names.length; i++) {
      if (i > 0) out.append(',');
      out.append(__cbq(names[i])).append(':').append(__cbVal(values[i]));
    }
    return out.append('}').toString();
  }
`;

const JS_BODY = (params: ParamSpec[]): string => `
  const __cbList = (n) => { const a = []; while (n) { a.push(n.val); n = n.next; } return a; };
  const __cbTree = (r) => {
    if (!r) return [];
    const a = [], q = [r];
    while (q.length) {
      const n = q.shift();
      if (!n) { a.push(null); continue; }
      a.push(n.val); q.push(n.left, n.right);
    }
    while (a.length && a[a.length - 1] === null) a.pop();
    return a;
  };
  const __cbTypes = ${TYPE_LIST(params)};
  return JSON.stringify(Object.fromEntries(${NAME_LIST(params)}.map((name, i) => {
    const v = [${PARAMS(params)}][i];
    return [name, __cbTypes[i] === 'ListNode' ? __cbList(v) : __cbTypes[i] === 'TreeNode' ? __cbTree(v) : v];
  })));
`;

// The helpers keep a single-underscore prefix: a leading double underscore
// mangles to `_Solution__cbEcho` inside the class body and never resolves.
const PY_BODY = (params: ParamSpec[]): string =>
  `return _cbEcho([${PARAMS(params)}], ${NAME_LIST(params)}, ${TYPE_LIST(params)})`;

const PY_PRELUDE = `
import json


def _cbList(n):
    out = []
    while n is not None:
        out.append(n.val)
        n = n.next
    return out


def _cbTree(root):
    if root is None:
        return []
    out = []
    queue = [root]
    while queue:
        node = queue.pop(0)
        if node is None:
            out.append(None)
            continue
        out.append(node.val)
        queue.append(node.left)
        queue.append(node.right)
    while out and out[-1] is None:
        out.pop()
    return out


def _cbEcho(values, names, types):
    record = {}
    for name, kind, value in zip(names, types, values):
        if kind == 'ListNode':
            value = _cbList(value)
        elif kind == 'TreeNode':
            value = _cbTree(value)
        record[name] = value
    return json.dumps(record, separators=(',', ':'))
`;

const CPP_PRELUDE = (params: ParamSpec[]): string => `
static std::string __cbQ(const std::string& value) {
  std::string out = "\\"";
  for (char c : value) {
    if (c == '"' || c == '\\\\') { out += '\\\\'; out += c; }
    else if (c == '\\n') out += "\\\\n";
    else if (c == '\\r') out += "\\\\r";
    else if (c == '\\t') out += "\\\\t";
    else if (static_cast<unsigned char>(c) < 32) {
      char buf[8]; std::snprintf(buf, sizeof(buf), "\\\\u%04x", static_cast<unsigned char>(c)); out += buf;
    } else out += c;
  }
  return out + '"';
}
static std::string __cbJson(const std::string& v) { return __cbQ(v); }
static std::string __cbJson(const char* v) { return __cbQ(v ? v : ""); }
static std::string __cbJson(char v) { return __cbQ(std::string(1, v)); }
static std::string __cbJson(bool v) { return v ? "true" : "false"; }
template <typename T, typename = std::enable_if_t<std::is_arithmetic_v<T>>>
static std::string __cbJson(T v) {
  if constexpr (std::is_floating_point_v<T>) {
    std::ostringstream out; out << std::setprecision(15) << v; return out.str();
  }
  return std::to_string(v);
}
static std::string __cbJson(ListNode* head) {
  std::string out = "[";
  std::set<ListNode*> seen;
  for (ListNode* n = head; n && seen.insert(n).second; n = n->next) {
    if (out.size() > 1) out += ',';
    out += std::to_string(n->val);
  }
  return out + ']';
}
static std::string __cbJson(TreeNode* root) {
  std::vector<std::string> values;
  std::vector<TreeNode*> queue(1, root);
  for (size_t head = 0; head < queue.size(); head++) {
    TreeNode* n = queue[head];
    if (!n) { values.push_back("null"); continue; }
    values.push_back(std::to_string(n->val));
    queue.push_back(n->left);
    queue.push_back(n->right);
  }
  while (!values.empty() && values.back() == "null") values.pop_back();
  std::string out = "[";
  for (size_t i = 0; i < values.size(); i++) { if (i) out += ','; out += values[i]; }
  return out + ']';
}
template <typename T>
static std::string __cbJson(const std::vector<T>& items) {
  std::string out = "[";
  for (size_t i = 0; i < items.size(); i++) { if (i) out += ','; out += __cbJson(items[i]); }
  return out + ']';
}
template <typename... Args>
static std::string __cbEcho(Args... values) {
  std::vector<std::string> items = {__cbJson(values)...};
  std::vector<std::string> names = ${INITIALIZER(params.map((p) => JSON.stringify(p.name)))};
  std::string out = "{";
  for (size_t i = 0; i < items.size(); i++) {
    if (i) out += ',';
    out += __cbQ(names[i]) + ':' + items[i];
  }
  return out + '}';
}
`;

const C_PRELUDE = `
static char __cbBuf[262144];
static int __cbAt = 0;
static int __cbFirst = 1;
static void __cbQ(const char* text) {
  __cbAt += snprintf(__cbBuf + __cbAt, sizeof(__cbBuf) - __cbAt, "\\"");
  for (const unsigned char* p = (const unsigned char*) text; *p; p++) {
    char c = (char) *p;
    if (c == '"' || c == '\\\\') __cbAt += snprintf(__cbBuf + __cbAt, sizeof(__cbBuf) - __cbAt, "\\\\%c", c);
    else if (c == '\\n') __cbAt += snprintf(__cbBuf + __cbAt, sizeof(__cbBuf) - __cbAt, "\\\\n");
    else if (c == '\\r') __cbAt += snprintf(__cbBuf + __cbAt, sizeof(__cbBuf) - __cbAt, "\\\\r");
    else if (c == '\\t') __cbAt += snprintf(__cbBuf + __cbAt, sizeof(__cbBuf) - __cbAt, "\\\\t");
    else if (*p < 32) __cbAt += snprintf(__cbBuf + __cbAt, sizeof(__cbBuf) - __cbAt, "\\\\u%04x", *p);
    else __cbBuf[__cbAt++] = c;
  }
  __cbBuf[__cbAt] = 0;
  __cbAt += snprintf(__cbBuf + __cbAt, sizeof(__cbBuf) - __cbAt, "\\"");
}
static void __cbTreeJson(struct TreeNode* root) {
  struct TreeNode* queue[4096];
  int count = 0;
  if (root) queue[count++] = root;
  for (int i = 0; i < count && count + 2 <= 4096; i++) {
    struct TreeNode* node = queue[i];
    if (!node) continue;
    queue[count++] = node->left;
    queue[count++] = node->right;
  }
  while (count > 0 && !queue[count - 1]) count--;
  __cbAt += snprintf(__cbBuf + __cbAt, sizeof(__cbBuf) - __cbAt, "[");
  for (int i = 0; i < count; i++) {
    if (i) __cbAt += snprintf(__cbBuf + __cbAt, sizeof(__cbBuf) - __cbAt, ",");
    if (!queue[i]) __cbAt += snprintf(__cbBuf + __cbAt, sizeof(__cbBuf) - __cbAt, "null");
    else __cbAt += snprintf(__cbBuf + __cbAt, sizeof(__cbBuf) - __cbAt, "%d", queue[i]->val);
  }
  __cbAt += snprintf(__cbBuf + __cbAt, sizeof(__cbBuf) - __cbAt, "]");
}
`;

/** One snprintf into the output buffer. */
const cAt = (args: string): string =>
  `__cbAt += snprintf(__cbBuf + __cbAt, sizeof(__cbBuf) - __cbAt, ${args});`;

/** The C statements that append one parameter's value, in the buffer. */
function cValueLines(type: string, name: string, writes: (text: string) => string): string[] {
  if (type === 'ListNode') return cListNodeLines(name, writes);
  if (type === 'TreeNode') return [`__cbTreeJson(${name});`];
  if (type.endsWith('[]')) return cArrayLines(type, name, writes);
  if (type === 'string' || type === 'any' || type === 'object') {
    // A string, or the driver's JSON text for a dynamic value: quote it.
    return [`__cbQ(${name});`];
  }
  if (type === 'char') return [`__cbQ((char[]){${name}, 0});`];
  if (type === 'bool') return [writes(`${name} ? "true" : "false"`)];
  if (type === 'long') return [cAt(`"%lld", ${name}`)];
  if (type === 'double') return [cAt(`"%g", ${name}`)];
  return [cAt(`"%d", ${name}`)];
}

/** The C statement that appends one array element. */
function cElementLines(element: string, name: string): string[] {
  if (element === 'char') return [`  __cbQ((char[]){${name}[__i], 0});`];
  if (element === 'string') return [`  __cbQ(${name}[__i]);`];
  if (element === 'bool') return [`  ${cAt(`"%s", ${name}[__i] ? "true" : "false"`)}`];
  if (element === 'double') return [`  ${cAt(`"%g", ${name}[__i]`)}`];
  if (element === 'long') return [`  ${cAt(`"%lld", ${name}[__i]`)}`];
  return [`  ${cAt(`"%d", ${name}[__i]`)}`];
}

/** The C statements for one array parameter, matrix included. */
function cArrayLines(type: string, name: string, writes: (text: string) => string): string[] {
  const lines = [writes('"["')];
  if (type === 'int[][]') {
    lines.push(`for (int __i = 0; __i < ${name}Size; __i++) {`);
    lines.push(`  if (__i) ${cAt('","')}`);
    lines.push(`  ${cAt('"["')}`);
    lines.push(`  for (int __j = 0; __j < ${name}ColSize[__i]; __j++) {`);
    lines.push(`    if (__j) ${cAt('","')}`);
    lines.push(`    ${cAt(`"%d", ${name}[__i][__j]`)}`);
    lines.push('  }');
    lines.push(`  ${cAt('"]"')}`);
    lines.push('}');
  } else {
    lines.push(`for (int __i = 0; __i < ${name}Size; __i++) {`);
    lines.push(`  if (__i) ${cAt('","')}`);
    lines.push(...cElementLines(type.slice(0, -2), name));
    lines.push('}');
  }
  lines.push(writes('"]"'));
  return lines;
}

/** The C statements for a ListNode parameter. */
function cListNodeLines(name: string, writes: (text: string) => string): string[] {
  return [
    '__cbFirst = 1;',
    writes('"["'),
    `for (struct ListNode* __n = ${name}; __n; __n = __n->next) {`,
    `  if (!__cbFirst) ${cAt('","')}`,
    '  __cbFirst = 0;',
    `  ${cAt(`"%d", __n->val`)}`,
    '}',
    writes('"]"'),
  ];
}

/** C's entry point body: one quoted key and one value per parameter. */
const C_BODY = (params: ParamSpec[]): string => {
  const writes = (text: string): string =>
    `__cbAt += snprintf(__cbBuf + __cbAt, sizeof(__cbBuf) - __cbAt, "%s", ${text});`;
  const out: string[] = ['__cbAt = 0;', '__cbBuf[0] = 0;', writes('"{"')];
  params.forEach((param, index) => {
    if (index) out.push(writes('","'));
    out.push(`__cbQ(${JSON.stringify(param.name)});`);
    out.push(writes('":"'));
    out.push(...cValueLines(param.type, param.name, writes));
  });
  out.push(writes('"}"'));
  out.push('return __cbBuf;');
  return out.join('\n');
};

const GO_PRELUDE = `
func __cbListNodeValues(head *ListNode) []int {
  out := []int{}
  for n := head; n != nil; n = n.Next { out = append(out, n.Val) }
  return out
}
func __cbTreeNodeValues(root *TreeNode) []interface{} {
  if root == nil { return []interface{}{} }
  out := []interface{}{}
  queue := []*TreeNode{root}
  for len(queue) > 0 {
    n := queue[0]; queue = queue[1:]
    if n == nil { out = append(out, nil); continue }
    out = append(out, n.Val)
    queue = append(queue, n.Left, n.Right)
  }
  for len(out) > 0 && out[len(out)-1] == nil { out = out[:len(out)-1] }
  return out
}
func __cbEcho(values []interface{}, names []string) string {
  record := map[string]interface{}{}
  for i, name := range names {
    v := values[i]
    if node, ok := v.(*ListNode); ok {
      record[name] = __cbListNodeValues(node)
      continue
    }
    if node, ok := v.(*TreeNode); ok {
      record[name] = __cbTreeNodeValues(node)
      continue
    }
    record[name] = v
  }
  text, _ := json.Marshal(record)
  return string(text)
}
`;

const CS_PRELUDE = `
  private static string __cbQ(string text) {
    return System.Text.Json.JsonSerializer.Serialize(text);
  }
  private static string __cbListJson(ListNode head) {
    var seen = new HashSet<ListNode>();
    var values = new List<string>();
    for (var n = head; n != null && seen.Add(n); n = n.next) values.Add(n.val.ToString());
    return "[" + string.Join(",", values) + "]";
  }
  private static string __cbTreeJson(TreeNode root) {
    var values = new List<string>();
    var queue = new List<TreeNode> { root };
    for (int i = 0; i < queue.Count; i++) {
      var n = queue[i];
      if (n == null) { values.Add("null"); continue; }
      values.Add(n.val.ToString());
      queue.Add(n.left); queue.Add(n.right);
    }
    while (values.Count > 0 && values[values.Count - 1] == "null") values.RemoveAt(values.Count - 1);
    return "[" + string.Join(",", values) + "]";
  }
  private static string __cbVal(object value) {
    if (value == null) return "null";
    if (value is ListNode head) return __cbListJson(head);
    if (value is TreeNode root) return __cbTreeJson(root);
    if (value is bool flag) return flag ? "true" : "false";
    if (value is char ch) return __cbQ(ch.ToString());
    if (value is string text) return __cbQ(text);
    if (value is Array array) {
      var items = new List<string>();
      foreach (var item in array) items.Add(__cbVal(item));
      return "[" + string.Join(",", items) + "]";
    }
    if (value is System.Collections.IDictionary map) {
      var items = new List<string>();
      foreach (System.Collections.DictionaryEntry entry in map) {
        items.Add(__cbQ(entry.Key.ToString() ?? "") + ":" + __cbVal(entry.Value));
      }
      return "{" + string.Join(",", items) + "}";
    }
    return System.Text.Json.JsonSerializer.Serialize(value);
  }
  private static string __cbEcho(object[] values, string[] names) {
    var items = new List<string>();
    for (int i = 0; i < names.Length; i++) items.Add(__cbQ(names[i]) + ":" + __cbVal(values[i]));
    return "{" + string.Join(",", items) + "}";
  }
`;

const SCALA_PRELUDE = `
  private def __cbQ(value: String): String = {
    val builder = new StringBuilder("\\"")
    value.foreach {
      case '"' => builder.append("\\\\\\"")
      case '\\\\' => builder.append("\\\\\\\\")
      case '\\n' => builder.append("\\\\n")
      case '\\r' => builder.append("\\\\r")
      case '\\t' => builder.append("\\\\t")
      case c if c < ' ' => builder.append("\\\\u" + c.toInt.toString.padTo(4, '0'))
      case c => builder.append(c)
    }
    builder.append('"').toString
  }
  private def __cbList(head: ListNode): String = {
    val seen = scala.collection.mutable.Set[ListNode]()
    val values = scala.collection.mutable.ListBuffer[String]()
    var n = head
    while (n != null && seen.add(n)) { values += n._val.toString; n = n.next }
    values.mkString("[", ",", "]")
  }
  private def __cbTree(root: TreeNode): String = {
    val values = scala.collection.mutable.ListBuffer[String]()
    val queue = scala.collection.mutable.Queue[TreeNode](root)
    while (queue.nonEmpty) {
      val n = queue.dequeue()
      if (n == null) values += "null"
      else { values += n._val.toString; queue.enqueue(n.left); queue.enqueue(n.right) }
    }
    while (values.nonEmpty && values.last == "null") values.remove(values.length - 1)
    values.mkString("[", ",", "]")
  }
  private def __cbVal(value: Any): String = value match {
    case null => "null"
    case flag: Boolean => flag.toString
    case number: Int => number.toString
    case number: Long => number.toString
    case number: Double => number.toString
    case text: String => __cbQ(text)
    case c: Char => __cbQ(c.toString)
    case node: ListNode => __cbList(node)
    case node: TreeNode => __cbTree(node)
    case array: Array[_] => array.map(__cbVal).mkString("[", ",", "]")
    case entries: Map[_, _] => entries.map { case (k, v) => __cbQ(k.toString) + ":" + __cbVal(v) }.mkString("{", ",", "}")
    case other => __cbQ(other.toString)
  }
`;

const ELIXIR_PRELUDE = `
  defp __cb_list(nil), do: []
  defp __cb_list(%{val: val, next: next}), do: [val | __cb_list(next)]

  defp __cb_tree(nil), do: []
  defp __cb_tree(root) do
    levels = __cb_levels([root], []) |> Enum.reverse()
    levels |> Enum.reverse() |> Enum.drop_while(&(&1 == nil)) |> Enum.reverse()
  end

  defp __cb_levels([], acc), do: acc
  defp __cb_levels([nil | rest], acc), do: __cb_levels(rest, [nil | acc])
  defp __cb_levels([%{val: val, left: left, right: right} | rest], acc) do
    __cb_levels(rest ++ [left, right], [val | acc])
  end
`;

const ERLANG_PRELUDE = `
cb_q(S) ->
  Escaped = lists:flatten(lists:map(fun(C) ->
    case C of
      $" -> "\\\\\\"";
      $\\\\ -> "\\\\\\\\";
      $\\n -> "\\\\n";
      $\\r -> "\\\\r";
      $\\t -> "\\\\t";
      _ when C < 32 -> io_lib:format("\\\\u~4.16.0B", [C]);
      _ -> [C]
    end
  end, unicode:characters_to_list(S))),
  ["\\"", Escaped, "\\""].

cb_q_key(K) when is_binary(K) -> cb_q(K);
cb_q_key(K) when is_list(K) -> cb_q(K);
cb_q_key(K) when is_atom(K) -> cb_q(atom_to_list(K));
cb_q_key(K) -> cb_q(io_lib:format("~p", [K])).

cb_list(nil) -> [];
cb_list(undefined) -> [];
cb_list(#{val := V, next := Next}) -> [V | cb_list(Next)].

cb_tree(nil) -> [];
cb_tree(undefined) -> [];
cb_tree(Root) -> lists:reverse(cb_trim(cb_levels([Root], []))).

cb_levels([], Acc) -> Acc;
cb_levels([nil | Rest], Acc) -> cb_levels(Rest, [null | Acc]);
cb_levels([undefined | Rest], Acc) -> cb_levels(Rest, [null | Acc]);
cb_levels([#{val := V, left := L, right := R} | Rest], Acc) ->
  cb_levels(Rest ++ [L, R], [V | Acc]).

cb_trim([null | Rest]) -> cb_trim(Rest);
cb_trim(List) -> List.

cb_printable([]) -> true;
cb_printable([C | Rest]) when is_integer(C), C >= 32, C =< 126 -> cb_printable(Rest);
cb_printable(_) -> false.

cb_val(nil) -> "null";
cb_val(undefined) -> "null";
cb_val(null) -> "null";
cb_val(true) -> "true";
cb_val(false) -> "false";
cb_val(N) when is_integer(N); is_float(N) -> lists:flatten(io_lib:format("~p", [N]));
cb_val(S) when is_binary(S) -> cb_q(S);
cb_val(S) when is_list(S) ->
  case cb_printable(S) of
    true -> cb_q(S);
    false -> "[" ++ string:join([cb_val(I) || I <- S], ",") ++ "]"
  end;
cb_val(M) when is_map(M) ->
  "{" ++ string:join([lists:flatten(cb_q_key(K)) ++ ":" ++ cb_val(V) || {K, V} <- maps:to_list(M)], ",") ++ "}".

cb_echo(Values, Names, Types) ->
  Fields = lists:zipwith(fun({Name, Type}, Value) ->
    Converted = case Type of
      "ListNode" -> cb_list(Value);
      "TreeNode" -> cb_tree(Value);
      _ -> Value
    end,
    lists:flatten(cb_q(Name)) ++ ":" ++ cb_val(Converted)
  end, lists:zip(Names, Types), Values),
  ["{", string:join(Fields, ","), "}"].
`;

/** A Kotlin echo value: a Char rides as its code unit on every target. */
function kotlinEcho(param: ParamSpec): string {
  if (param.type === 'char') return `${param.name}.code`;
  if (param.type === 'char[]') return `${param.name}.map { it.code }`;
  if (param.type === 'char[][]') return `${param.name}.map { row -> row.map { it.code } }`;
  return param.name;
}

/** Inline Dart chain walk: the probe compiles the solution without helpers. */
const DART_LIST_WALK = (name: string): string =>
  `(() { final out = <int>[]; var n = ${name}; final seen = <Object?>{}; ` +
  `while (n != null && seen.add(n)) { out.add(n.val); n = n.next; } return out; })()`;

/** Inline Dart level-order walk with trailing nulls trimmed. */
const DART_TREE_WALK = (name: string): string =>
  `(() { final out = <Object?>[]; if (${name} == null) return out; ` +
  `final queue = <TreeNode?>[${name}]; var head = 0; ` +
  `while (head < queue.length) { final n = queue[head++]; ` +
  `if (n == null) { out.add(null); continue; } out.add(n.val); queue.add(n.left); queue.add(n.right); } ` +
  `while (out.isNotEmpty && out.last == null) { out.removeLast(); } return out; })()`;

const PLANS: Record<LanguageId, EchoPlan> = {
  javascript: { body: JS_BODY },
  typescript: { body: JS_BODY },
  python: { body: PY_BODY, prelude: PY_PRELUDE, placement: 'python' },
  python3: { body: PY_BODY, prelude: PY_PRELUDE, placement: 'python' },
  java: {
    body: (params) =>
      `return __cbEcho(new Object[]{${PARAMS(params)}}, new String[]${INITIALIZER(params.map((p) => JSON.stringify(p.name)))});`,
    // The helpers ride inside `Solution`: helpers at the top of the file would
    // be members of the generated `Main`.
    prelude: `${JAVA_QUOTE}\n${JAVA_VAL}`,
    placement: 'class',
  },
  cpp: { body: (params) => `return __cbEcho(${PARAMS(params)});`, prelude: CPP_PRELUDE },
  c: { body: C_BODY, prelude: C_PRELUDE, placement: 'c' },
  go: {
    body: (params) =>
      `return __cbEcho([]interface{}{${PARAMS(params)}}, []string${INITIALIZER(params.map((p) => JSON.stringify(p.name)))});`,
    header: (header) => header.replace(') {', ') string {'),
    prelude: GO_PRELUDE,
  },
  rust: {
    body: (params) => `
    let fields: Vec<String> = vec![${pairs(
      params,
      (param) => `format!("{}:{}", ${JSON.stringify(JSON.stringify(param.name))}, ${param.name}.__codebro_json())`,
    )}];
    format!("{{{}}}", fields.join(","))
`,
    header: (header) => header.replace(') {', ') -> String {'),
  },
  ruby: {
    body: (params) => `
    __cbTypes = ${TYPE_LIST(params)}
    __cbNames = ${NAME_LIST(params)}
    __cbValues = [${PARAMS(params)}]
    record = {}
    __cbNames.each_with_index do |name, i|
      value = __cbValues[i]
      value = __codebro_list_json(value) if __cbTypes[i] == 'ListNode'
      value = __codebro_tree_json(value) if __cbTypes[i] == 'TreeNode'
      record[name] = value
    end
    JSON.generate(record)
`,
  },
  php: {
    body: (params) => `
    $__cbTypes = ${TYPE_LIST(params)};
    $__cbNames = ${NAME_LIST(params)};
    $__cbValues = [${params.map((param) => `$${param.name}`).join(', ')}];
    $__cbList = function ($n) {
      $out = [];
      while ($n !== null) { $out[] = $n->val; $n = $n->next; }
      return $out;
    };
    $__cbTree = function ($root) {
      if ($root === null) return [];
      $out = []; $queue = [$root];
      while ($queue) {
        $n = array_shift($queue);
        if ($n === null) { $out[] = null; continue; }
        $out[] = $n->val;
        $queue[] = $n->left; $queue[] = $n->right;
      }
      while ($out && end($out) === null) array_pop($out);
      return $out;
    };
    $record = [];
    foreach ($__cbNames as $i => $name) {
      $value = $__cbValues[$i];
      if ($__cbTypes[$i] === 'ListNode') $value = $__cbList($value);
      if ($__cbTypes[$i] === 'TreeNode') $value = $__cbTree($value);
      $record[$name] = $value;
    }
    return json_encode($record, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
`,
  },
  csharp: {
    body: (params) =>
      `return __cbEcho(new object[]{${PARAMS(params)}}, new string[]${INITIALIZER(params.map((p) => JSON.stringify(p.name)))});`,
    prelude: CS_PRELUDE,
    placement: 'class',
  },
  kotlin: {
    body: (params) => `return JSON.stringify(__codebroPlain(mapOf(${pairs(
      params,
      (param) => `${JSON.stringify(param.name)} to ${kotlinEcho(param)}`,
    )})))`,
    header: (header) => header.replace(') {', '): String {'),
  },
  swift: {
    body: (params) => `"{" + [${pairs(
      params,
      (param) => `${JSON.stringify(JSON.stringify(param.name))} + ":" + __codebroJSON(${param.name})`,
    )}].joined(separator: ",") + "}"`,
    header: (header) => header.replace(') {', ') -> String {'),
  },
  dart: {
    // The template answers `dynamic`: a Map rides through the driver's own
    // encoder. The browser probe compiles the solution alone, so node arguments
    // walk their chains inline instead of calling a harness helper.
    body: (params) =>
      `return {${pairs(params, (param) => {
        const key = JSON.stringify(param.name);
        if (param.type === 'ListNode') return `${key}: ${DART_LIST_WALK(param.name)}`;
        if (param.type === 'TreeNode') return `${key}: ${DART_TREE_WALK(param.name)}`;
        return `${key}: ${param.name}`;
      })} };`,
  },
  scala: {
    body: (params) => `return "{" + List(${pairs(
      params,
      (param) => `${JSON.stringify(JSON.stringify(param.name))} + ":" + __cbVal(${param.name})`,
    )}).mkString(",") + "}"`,
    header: (header) => header.replace(') = {', '): String = {'),
    prelude: SCALA_PRELUDE,
    placement: 'object',
  },
  elixir: {
    body: (params) => `
    values = [${PARAMS(params)}]
    names = ${NAME_LIST(params)}
    types = ${TYPE_LIST(params)}
    record =
      names
      |> Enum.zip(types)
      |> Enum.zip(values)
      |> Enum.map(fn {{name, kind}, value} ->
        value =
          case kind do
            "ListNode" -> __cb_list(value)
            "TreeNode" -> __cb_tree(value)
            _ -> value
          end
        {name, value}
      end)
      |> Map.new()
    Jason.encode!(record)
`,
    prelude: ELIXIR_PRELUDE,
    placement: 'module',
  },
  erlang: {
    body: (params) =>
      `iolist_to_binary(cb_echo([${params.map((param) => CAPITALIZE(param.name)).join(', ')}], ${NAME_LIST(params)}, ${TYPE_LIST(params)})).`,
    prelude: ERLANG_PRELUDE,
    placement: 'erlang',
  },
  racket: {
    // Racket's stub is `(void)` inside the form, so the body is an expression.
    // List items are space-separated: a bare comma reads as `unquote` and only
    // works inside a quasiquote.
    body: (params) => `(string-append "{" (string-join (list ${params
      .map(
        (param) =>
          `(let ([name ${JSON.stringify(JSON.stringify(param.name))}]) (string-append name ":" (__codebro-json ${param.name})))`,
      )
      .join(' ')}) ",") "}")`,
  },
};

/**
 * The stub statement after the writable markers, per language. Each one is the
 * tail the marker replacement consumes: leaving it behind is a second return.
 */
const STUB_TAIL: Partial<Record<LanguageId, string>> = {
  java: 'return null;[^\\n]*',
  csharp: 'return null;[^\\n]*',
  c: 'return "";[^\\n]*',
  erlang: 'ok\\.[^\\n]*',
  python: 'pass[^\\n]*',
  python3: 'pass[^\\n]*',
  // Racket's stub is a form closer: only `(void)` is consumed, so the `define`
  // keeps its own closing parenthesis.
  racket: '\\(void\\)',
};

/**
 * Replaces the template's writable section, preserving its signature and
 * wrapper. Languages with a stub statement after the markers lose it: leaving
 * one behind is a second return that never compiles.
 */
function withBody(language: LanguageId, template: string, body: string): string {
  const stub = STUB_TAIL[language] ? `[ \\t]*${STUB_TAIL[language]}` : '';
  const pattern = new RegExp(
    `[ \\t]*\\S[^\\n]*write code below\\n\\n[ \\t]*\\S[^\\n]*write code above\\n?${stub}`,
  );
  // `replace` decodes `$&` and friends in a string result, so the body is
  // returned from a replacer function to keep its text verbatim (the Python
  // caller's leading indent is deliberate and must survive).
  return template.replace(pattern, () => body);
}

const preludeOf = (plan: EchoPlan, params: ParamSpec[]): string => {
  const prelude = plan.prelude ?? '';
  return typeof prelude === 'function' ? prelude(params) : prelude;
};

/** Builds an echo solution for `spec` in `language`. */
interface PlacementContext {
  body: string;
  prelude: string;
  language: LanguageId;
  template: string;
  rawBody: string;
}

/** Where each plan's helpers ride; anything absent keeps them above the body. */
const PLACEMENT_HANDLERS: Record<string, (ctx: PlacementContext) => string> = {
  module: ({ body, prelude }) => body.replace(/^(defmodule Solution do\n)/m, `$1${prelude}`),
  object: ({ body, prelude }) => body.replace(/^object Solution \{\n/, `object Solution {\n${prelude.trim()}\n`),
  class: ({ body, prelude }) => body.replace(/^(?:public )?class Solution \{\n/, `$&${prelude.trim()}\n`),
  erlang: ({ body, prelude }) => {
    // The stub's `ok.` is a second clause for the entry point; the echo body is
    // the clause, and the helpers are forms of their own after it.
    const clause = body.replace(/\n[ \t]*ok\.\n?/, '\n');
    const helpers = prelude.trim() ? `\n${prelude.trim()}\n` : '';
    return `${clause}${helpers}`;
  },
  python: ({ prelude, language, template, rawBody }) => {
    // Python's helpers are module-level functions above the class, and its
    // entry-point body sits one level in from the `def`.
    const helpers = prelude.trim() ? `${prelude.trim()}\n\n` : '';
    return helpers + withBody(language, template, `        ${rawBody}`);
  },
};

export function echoSolution(language: LanguageId, spec: DriverSpec): string {
  const plan = PLANS[language];
  let template = functionTemplate(language, spec);
  if (plan.header) template = plan.header(template);
  const rawBody = plan.body(spec.params).trim();
  const body = withBody(language, template, rawBody);
  const prelude = preludeOf(plan, spec.params);
  const place = PLACEMENT_HANDLERS[plan.placement ?? 'top'];
  if (place) return place({ body, prelude, language, template, rawBody });
  return `${prelude ? `${prelude.trim()}\n\n` : ''}${body}`;
}
