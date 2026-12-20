import { entryName, escapeRegExp, listNodeArray, splitCommaList, treeNodeArray } from '../driver';
import type { HarnessCase } from './protocol';

/** Marker prefixed to each per-case JSON record printed by the Java harness. */
export const JAVA_RESULT_MARKER = '__CODEBRO_RESULT__';

/** A per-case record printed by the Java harness. */
export interface JavaCaseRecord {
  caseId: string;
  ok: boolean;
  actual?: string | null;
  error?: string | null;
  stdout?: string;
  stderr?: string;
  durationMs?: number;
}

interface JavaHarnessInput {
  code: string;
  functionName: string;
  cases: HarnessCase[];
}

interface JavaSignature {
  returnType: string;
  paramTypes: string[];
}

/* ------------------------------ Signature discovery ------------------------------ */

/** Declared type of one Java parameter, e.g. `final int[] nums` -> `int[]`. */
function parameterType(parameter: string): string {
  const cleaned = parameter
    .replace(/@\w+(?:\([^)]*\))?/g, ' ')
    .replace(/\bfinal\b/g, ' ')
    .trim();
  if (!cleaned) return '';
  const named = /^(.*?)\s*([A-Za-z_$][\w$]*)$/s.exec(cleaned);
  const type = named?.[1].trim() || cleaned;
  return type.replace(/\.\.\.\s*$/, '[]').replace(/\s+/g, '');
}

/**
 * Finds the user's declared method to learn its real parameter types. The
 * java-wasm runtime cannot invoke methods reflectively with array arguments,
 * so the harness has to emit a statically typed call and javac must resolve it.
 */
function parseSignature(code: string, functionName: string): JavaSignature | null {
  const pattern = new RegExp(
    `(?:^|[^\\w$])(?:public|protected|private)\\s+(?:(?:static|final|synchronized|abstract|native|strictfp)\\s+)*` +
      `([\\w.$]+(?:\\s*<[^;{}]*>)?(?:\\s*\\[\\s*\\])*)\\s+${escapeRegExp(functionName)}\\s*\\(([^)]*)\\)`,
  );
  const match = pattern.exec(code);
  if (!match) return null;
  const paramTypes = splitCommaList(match[2]).map(parameterType).filter(Boolean);
  return { returnType: match[1].replace(/\s+/g, ''), paramTypes };
}

/* -------------------------------- Java literals -------------------------------- */

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function inferType(value: unknown): string {
  if (typeof value === 'number') return Number.isInteger(value) ? 'int' : 'double';
  if (typeof value === 'boolean') return 'boolean';
  if (typeof value === 'string') return 'String';
  if (Array.isArray(value)) return value.length ? `${inferType(value[0])}[]` : 'Object[]';
  return 'Object';
}

function javaString(value: string): string {
  return JSON.stringify(value);
}

const CHAR_ESCAPES: Record<string, string> = {
  "'": "\\'",
  '\\': '\\\\',
  '\n': '\\n',
  '\r': '\\r',
  '\t': '\\t',
};

function charLiteral(value: string): string {
  const char = value.charAt(0) || ' ';
  return `'${CHAR_ESCAPES[char] ?? char}'`;
}

function numberText(value: unknown): string {
  return typeof value === 'number' ? String(value) : '0';
}

function arrayLiteral(value: unknown, componentType: string): string {
  const items = Array.isArray(value) ? value : [];
  const elements = items.map((item) => literal(item, componentType)).join(', ');
  return `new ${componentType}[]{${elements}}`;
}

/** Component type for a bare array when the method signature is unknown. */
function arrayComponent(values: unknown[]): string {
  if (!values.length) return 'Object';
  if (values.every((item) => typeof item === 'number')) {
    return values.every((item) => Number.isInteger(item)) ? 'int' : 'double';
  }
  if (values.every((item) => typeof item === 'string')) return 'String';
  return inferType(values[0]);
}

function shapeLiteral(value: unknown): string {
  if (Array.isArray(value)) return arrayLiteral(value, arrayComponent(value));
  if (typeof value === 'string') return javaString(value);
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  return 'null';
}

function containerArgs(type: string): string[] {
  const start = type.indexOf('<');
  if (start < 0) return [];
  return splitCommaList(type.slice(start + 1, type.lastIndexOf('>')));
}

function listLiteral(value: unknown, type: string): string {
  const [elementType = 'Object'] = containerArgs(type);
  const items = Array.isArray(value) ? value : [];
  const elements = items.map((item) => literal(item, elementType)).join(', ');
  return `java.util.Arrays.asList(${elements})`;
}

function mapLiteral(value: unknown, type: string): string {
  const [keyType = 'Object', valueType = 'Object'] = containerArgs(type);
  const entries = isRecord(value) ? Object.entries(value) : [];
  const pairs = entries.flatMap(([key, entry]) => [literal(key, keyType), literal(entry, valueType)]);
  return `__cbMap(${pairs.join(', ')})`;
}

const SCALAR_LITERALS: Record<string, (value: unknown) => string> = {
  int: numberText,
  Integer: numberText,
  long: (value) => `${numberText(value)}L`,
  Long: (value) => `${numberText(value)}L`,
  short: (value) => `(short) ${numberText(value)}`,
  Short: (value) => `(short) ${numberText(value)}`,
  byte: (value) => `(byte) ${numberText(value)}`,
  Byte: (value) => `(byte) ${numberText(value)}`,
  double: (value) => `${numberText(value)}d`,
  Double: (value) => `${numberText(value)}d`,
  float: (value) => `${numberText(value)}f`,
  Float: (value) => `${numberText(value)}f`,
  boolean: (value) => String(Boolean(value)),
  Boolean: (value) => String(Boolean(value)),
  char: (value) => charLiteral(String(value)),
  Character: (value) => charLiteral(String(value)),
  String: (value) => javaString(String(value)),
  'java.lang.String': (value) => javaString(String(value)),
  CharSequence: (value) => javaString(String(value)),
  Number: numberText,
  Object: shapeLiteral,
};

function listNodeLiteral(value: unknown): string {
  const values = listNodeArray(value);
  return `__cbListNode(new int[]{${values.map((item) => numberText(item)).join(', ')}})`;
}

function treeNodeLiteral(value: unknown): string {
  const values = treeNodeArray(value);
  const items = values.map((item) => (item === null || item === undefined ? 'null' : numberText(item)));
  return `__cbTreeNode(new Integer[]{${items.join(', ')}})`;
}

/** Java expression for a parsed JSON argument, targeting the declared type when known. */
function literal(value: unknown, type: string): string {
  const normalized = type.replace(/\s+/g, '');
  const simple = normalized.replace(/^java\.(?:util|lang)\./, '');
  if (simple === 'ListNode') return listNodeLiteral(value);
  if (simple === 'TreeNode') return treeNodeLiteral(value);
  const scalar = SCALAR_LITERALS[simple] ?? SCALAR_LITERALS[normalized];
  if (scalar) return scalar(value);
  if (simple.endsWith('[]')) return arrayLiteral(value, simple.slice(0, -2));
  if (simple.startsWith('List<')) return listLiteral(value, simple);
  if (simple.startsWith('Set<')) return `new java.util.LinkedHashSet<>(${listLiteral(value, simple)})`;
  if (simple.startsWith('Map<')) return mapLiteral(value, simple);
  return shapeLiteral(value);
}

function argumentList(args: unknown[], paramTypes: string[]): string {
  return args.map((arg, index) => literal(arg, paramTypes[index] ?? inferType(arg))).join(', ');
}

/* -------------------------------- Source assembly -------------------------------- */

const JAVA_IMPORTS = ['import java.io.*;', 'import java.util.*;'].join('\n');

/**
 * LeetCode's node types. A solution that declares ListNode/TreeNode parameters
 * or returns them expects these classes; a user who defines their own keeps it.
 */
const JAVA_LIST_NODE = String.raw`
class ListNode {
  int val;
  ListNode next;
  ListNode() {}
  ListNode(int val) { this.val = val; }
  ListNode(int val, ListNode next) { this.val = val; this.next = next; }
}
`;

const JAVA_TREE_NODE = String.raw`
class TreeNode {
  int val;
  TreeNode left;
  TreeNode right;
  TreeNode() {}
  TreeNode(int val) { this.val = val; }
  TreeNode(int val, TreeNode left, TreeNode right) { this.val = val; this.left = left; this.right = right; }
}
`;

/** Node classes the user's code does not already declare. */
function nodePrelude(code: string): string {
  const listNode = /\bclass\s+ListNode\b/.test(code) ? '' : JAVA_LIST_NODE;
  const treeNode = /\bclass\s+TreeNode\b/.test(code) ? '' : JAVA_TREE_NODE;
  return `${listNode}${treeNode}`;
}

/**
 * javac requires a public top-level type to live in a file with its name, but
 * the java-wasm runtime always compiles `Main.java`, so public user classes
 * would be rejected. Package declarations are dropped for the same reason.
 */
function normalizeUserCode(code: string): string {
  const withoutPackage = code.replace(/^\s*package\s+[\w.]+\s*;/m, '');
  return withoutPackage.replace(
    /^public(\s+(?:(?:final|abstract|sealed|non-sealed|strictfp|static)\s+)*(?:class|interface|enum|record)\b)/gm,
    '$1',
  );
}

function runCalls(cases: HarnessCase[]): string {
  return cases.map((testCase, index) => `    __cbRun(${javaString(testCase.caseId)}, ${index});`).join('\n');
}

function callCases(input: JavaHarnessInput, signature: JavaSignature | null): string {
  const paramTypes = signature?.paramTypes ?? [];
  return input.cases
    .map((testCase, index) => {
      const call = `solution.${input.functionName}(${argumentList(testCase.args, paramTypes)})`;
      return signature?.returnType === 'void'
        ? `      case ${index}: { ${call}; return null; }`
        : `      case ${index}: return ${call};`;
    })
    .join('\n');
}

function harnessSource(input: JavaHarnessInput, signature: JavaSignature | null): string {
  return String.raw`${nodePrelude(input.code)}
public class Main {
  static final String RESULT_MARKER = "${JAVA_RESULT_MARKER}";

  public static void main(String[] args) {
${runCalls(input.cases)}
  }

  static Object __cbCall(int index) throws Throwable {
    Solution solution = new Solution();
    switch (index) {
${callCases(input, signature)}
      default: throw new IllegalArgumentException("Unknown case index: " + index);
    }
  }

  static void __cbRun(String caseId, int index) {
    PrintStream originalOut = System.out;
    PrintStream originalErr = System.err;
    ByteArrayOutputStream capturedOut = new ByteArrayOutputStream();
    ByteArrayOutputStream capturedErr = new ByteArrayOutputStream();
    long startedAt = System.currentTimeMillis();
    Object value = null;
    String error = null;
    boolean ok = false;
    try {
      System.setOut(new PrintStream(capturedOut));
      System.setErr(new PrintStream(capturedErr));
      value = __cbCall(index);
      ok = true;
    } catch (Throwable thrown) {
      error = __cbDescribe(thrown);
      try { thrown.printStackTrace(); } catch (Throwable ignored) {}
    } finally {
      System.out.flush();
      System.err.flush();
      System.setOut(originalOut);
      System.setErr(originalErr);
    }
    long durationMs = System.currentTimeMillis() - startedAt;
    String actual = null;
    if (ok) {
      try {
        actual = __cbJson(value);
      } catch (Throwable thrown) {
        actual = __cbQuote(String.valueOf(value));
      }
    }
    StringBuilder record = new StringBuilder(RESULT_MARKER);
    record.append("{\"caseId\":").append(__cbQuote(caseId));
    record.append(",\"ok\":").append(ok);
    record.append(",\"actual\":").append(actual == null ? "null" : __cbQuote(actual));
    record.append(",\"error\":").append(error == null ? "null" : __cbQuote(error));
    record.append(",\"stdout\":").append(__cbQuote(capturedOut.toString()));
    record.append(",\"stderr\":").append(__cbQuote(capturedErr.toString()));
    record.append(",\"durationMs\":").append(durationMs);
    record.append("}");
    System.out.println(record);
  }

  static String __cbDescribe(Throwable thrown) {
    String name = thrown.getClass().getName();
    String message = thrown.getMessage();
    return message == null ? name : name + ": " + message;
  }

  static String __cbQuote(String text) {
    StringBuilder out = new StringBuilder("\"");
    for (int i = 0; i < text.length(); i++) {
      char c = text.charAt(i);
      if (c == '"' || c == '\\') out.append('\\').append(c);
      else if (c == '\n') out.append("\\n");
      else if (c == '\r') out.append("\\r");
      else if (c == '\t') out.append("\\t");
      else if (c < 32) {
        out.append("\\u");
        String hex = Integer.toHexString(c);
        for (int pad = hex.length(); pad < 4; pad++) out.append('0');
        out.append(hex);
      } else out.append(c);
    }
    return out.append('"').toString();
  }

  static ListNode __cbListNode(int[] values) {
    ListNode head = null;
    for (int index = values.length - 1; index >= 0; index--) head = new ListNode(values[index], head);
    return head;
  }

  static TreeNode __cbTreeNode(Integer[] values) {
    if (values.length == 0 || values[0] == null) return null;
    TreeNode root = new TreeNode(values[0]);
    List<TreeNode> queue = new ArrayList<>();
    queue.add(root);
    int head = 0;
    int index = 1;
    while (head < queue.size() && index < values.length) {
      TreeNode node = queue.get(head++);
      if (index < values.length) {
        Integer value = values[index++];
        if (value != null) {
          node.left = new TreeNode(value);
          queue.add(node.left);
        }
      }
      if (index < values.length) {
        Integer value = values[index++];
        if (value != null) {
          node.right = new TreeNode(value);
          queue.add(node.right);
        }
      }
    }
    return root;
  }

  static String __cbListNodeJson(ListNode head) {
    StringBuilder out = new StringBuilder("[");
    Set<ListNode> seen = new HashSet<>();
    for (ListNode node = head; node != null && seen.add(node); node = node.next) {
      if (out.length() > 1) out.append(',');
      out.append(node.val);
    }
    return out.append(']').toString();
  }

  static String __cbTreeNodeJson(TreeNode root) {
    List<String> values = new ArrayList<>();
    List<TreeNode> queue = new ArrayList<>();
    queue.add(root);
    for (int head = 0; head < queue.size(); head++) {
      TreeNode node = queue.get(head);
      if (node == null) {
        values.add("null");
        continue;
      }
      values.add(String.valueOf(node.val));
      queue.add(node.left);
      queue.add(node.right);
    }
    while (!values.isEmpty() && values.get(values.size() - 1).equals("null")) {
      values.remove(values.size() - 1);
    }
    return "[" + String.join(",", values) + "]";
  }

  static String __cbJson(Object value) {
    if (value == null) return "null";
    if (value instanceof ListNode) return __cbListNodeJson((ListNode) value);
    if (value instanceof TreeNode) return __cbTreeNodeJson((TreeNode) value);
    if (value instanceof CharSequence || value instanceof Character) return __cbQuote(value.toString());
    if (value instanceof Boolean) return value.toString();
    if (value instanceof Number) return __cbNumber((Number) value);
    if (value instanceof int[]) return __cbInts((int[]) value);
    if (value instanceof long[]) return __cbLongs((long[]) value);
    if (value instanceof double[]) return __cbDoubles((double[]) value);
    if (value instanceof float[]) return __cbFloats((float[]) value);
    if (value instanceof short[]) return __cbShorts((short[]) value);
    if (value instanceof byte[]) return __cbBytes((byte[]) value);
    if (value instanceof boolean[]) return __cbBooleans((boolean[]) value);
    if (value instanceof char[]) return __cbChars((char[]) value);
    if (value instanceof Object[]) return __cbObjects((Object[]) value);
    if (value instanceof Iterable) return __cbIterable((Iterable<?>) value);
    if (value instanceof Map) return __cbMapJson((Map<?, ?>) value);
    return __cbQuote(String.valueOf(value));
  }

  static String __cbNumber(Number number) {
    double asDouble = number.doubleValue();
    if (Double.isNaN(asDouble) || Double.isInfinite(asDouble)) return __cbQuote(number.toString());
    return number.toString();
  }

  static String __cbInts(int[] values) {
    StringBuilder out = new StringBuilder("[");
    for (int i = 0; i < values.length; i++) out.append(i == 0 ? "" : ",").append(values[i]);
    return out.append(']').toString();
  }

  static String __cbLongs(long[] values) {
    StringBuilder out = new StringBuilder("[");
    for (int i = 0; i < values.length; i++) out.append(i == 0 ? "" : ",").append(values[i]);
    return out.append(']').toString();
  }

  static String __cbDoubles(double[] values) {
    StringBuilder out = new StringBuilder("[");
    for (int i = 0; i < values.length; i++) out.append(i == 0 ? "" : ",").append(values[i]);
    return out.append(']').toString();
  }

  static String __cbFloats(float[] values) {
    StringBuilder out = new StringBuilder("[");
    for (int i = 0; i < values.length; i++) out.append(i == 0 ? "" : ",").append(values[i]);
    return out.append(']').toString();
  }

  static String __cbShorts(short[] values) {
    StringBuilder out = new StringBuilder("[");
    for (int i = 0; i < values.length; i++) out.append(i == 0 ? "" : ",").append(values[i]);
    return out.append(']').toString();
  }

  static String __cbBytes(byte[] values) {
    StringBuilder out = new StringBuilder("[");
    for (int i = 0; i < values.length; i++) out.append(i == 0 ? "" : ",").append(values[i]);
    return out.append(']').toString();
  }

  static String __cbBooleans(boolean[] values) {
    StringBuilder out = new StringBuilder("[");
    for (int i = 0; i < values.length; i++) out.append(i == 0 ? "" : ",").append(values[i]);
    return out.append(']').toString();
  }

  static String __cbChars(char[] values) {
    StringBuilder out = new StringBuilder("[");
    for (int i = 0; i < values.length; i++) out.append(i == 0 ? "" : ",").append(__cbQuote(String.valueOf(values[i])));
    return out.append(']').toString();
  }

  static String __cbObjects(Object[] values) {
    StringBuilder out = new StringBuilder("[");
    for (int i = 0; i < values.length; i++) out.append(i == 0 ? "" : ",").append(__cbJson(values[i]));
    return out.append(']').toString();
  }

  static String __cbIterable(Iterable<?> values) {
    StringBuilder out = new StringBuilder("[");
    boolean first = true;
    for (Object value : values) {
      if (!first) out.append(',');
      first = false;
      out.append(__cbJson(value));
    }
    return out.append(']').toString();
  }

  static String __cbMapJson(Map<?, ?> values) {
    StringBuilder out = new StringBuilder("{");
    boolean first = true;
    for (Map.Entry<?, ?> entry : values.entrySet()) {
      if (!first) out.append(',');
      first = false;
      out.append(__cbQuote(String.valueOf(entry.getKey()))).append(':').append(__cbJson(entry.getValue()));
    }
    return out.append('}').toString();
  }

  static <K, V> Map<K, V> __cbMap(Object... pairs) {
    Map<K, V> map = new LinkedHashMap<>();
    for (int i = 0; i + 1 < pairs.length; i += 2) map.put((K) pairs[i], (V) pairs[i + 1]);
    return map;
  }
}
`;
}

/**
 * Builds the single Java source compiled by the java-wasm runtime: shared
 * imports, the user's `Solution`, then a `Main` driver whose `__cbCall` holds
 * one statically typed call per case and whose `__cbRun` captures stdout/stderr,
 * serializes the return value and prints one JSON record per case.
 */
export function buildJavaHarness(input: JavaHarnessInput): string {
  const entryInput = { ...input, functionName: entryName('java', input.functionName) };
  const signature = parseSignature(entryInput.code, entryInput.functionName);
  return [JAVA_IMPORTS, normalizeUserCode(entryInput.code), harnessSource(entryInput, signature)].join('\n');
}
