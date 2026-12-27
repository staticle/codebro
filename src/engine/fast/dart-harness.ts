import { entryName, escapeRegExp, splitCommaList } from '../driver';
import type { HarnessCase } from './protocol';

/** How the harness reaches the problem function in the user's Dart code. */
export type DartInvocation = 'function' | 'instance' | 'static';

interface DartHarnessInput {
  code: string;
  functionName: string;
  cases: HarnessCase[];
  invocation: DartInvocation;
}

const INVOCATIONS: Record<DartInvocation, (functionName: string) => string> = {
  function: (name) => `Function.apply(${name}, args)`,
  instance: (name) => `Function.apply(Solution().${name}, args)`,
  static: (name) => `Function.apply(Solution.${name}, args)`,
};

/**
 * Base64 keeps the case payload free of quotes and backslashes, so it can be
 * embedded in a Dart string literal whatever the test data contains.
 */
function encodePayload(cases: HarnessCase[]): string {
  const bytes = new TextEncoder().encode(JSON.stringify(cases));
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

/** LeetCode's node classes, for problems that declare ListNode/TreeNode parameters. */
const DART_LIST_NODE = `
class ListNode {
  int val;
  ListNode? next;
  ListNode([this.val = 0, this.next]);
}
`;

const DART_TREE_NODE = `
class TreeNode {
  int val;
  TreeNode? left;
  TreeNode? right;
  TreeNode([this.val = 0, this.left, this.right]);
}
`;

/** Node classes the user's code does not already declare. */
export function nodeSource(code: string): string {
  const listNode = /\bclass\s+ListNode\b/.test(code) ? '' : DART_LIST_NODE;
  const treeNode = /\bclass\s+TreeNode\b/.test(code) ? '' : DART_TREE_NODE;
  return `${listNode}${treeNode}`;
}

/**
 * The static conversion cases for the declared list types: `List<double>` and
 * friends need element casts at compile time, because `Function.apply` checks
 * the declared parameter type and a `List<dynamic>` fails it at runtime.
 */
function typedArgCases(types: string[]): string {
  const seen = new Set<string>();
  const cases: string[] = [];
  const emit = (type: string): void => {
    if (seen.has(type)) return;
    seen.add(type);
    if (type.startsWith('List<') && type.endsWith('>') && !type.includes('ListNode') && !type.includes('TreeNode')) {
      const inner = type.slice(5, -1);
      emit(inner);
      cases.push(`    case '${type}': return (value as List).map<${inner}>((e) => __codebroTypedArg(e, '${inner}')).toList();`);
      return;
    }
    const leaf = LEAF_CONVERSIONS[type];
    if (leaf) cases.push(`    case '${type}': return ${leaf};`);
  };
  for (const type of types) emit(type);
  return cases.join('\n');
}

/** Element conversions for the scalar leaves of a declared list type. */
const LEAF_CONVERSIONS: Record<string, string> = {
  int: '(value as num).toInt()',
  double: '(value as num).toDouble()',
  num: '(value as num)',
  bool: '(value as bool)',
  String: '(value as String)',
};

/** Declared types of the user's parameters, in order. */
function signatureTypes(code: string, functionName: string): string[] {
  const match = new RegExp(`\\b${escapeRegExp(functionName)}\\s*\\(([^)]*)\\)`).exec(code);
  if (!match || !match[1].trim()) return [];
  return splitCommaList(match[1]).map((parameter) => {
    const tokens = parameter.split(/\s+/).filter(Boolean);
    return tokens.slice(0, -1).join('').trim();
  });
}

/**
 * Builds the Dart program compiled together with the user's code: the user's
 * code, then a driver that calls the problem function once per case, printing
 * `__CODEBRO_CASE__<id>` before and `__CODEBRO_RESULT__<json>` after each one.
 *
 * `dart:core` is imported implicitly; only async and convert are needed. The
 * imports come first because Dart requires all directives before declarations.
 */
export function buildDartHarness({ code, functionName, cases, invocation }: DartHarnessInput): string {
  const entry = entryName('dart', functionName);
  const payload = encodePayload(cases);
  const typeList = signatureTypes(code, entry);
  const types = JSON.stringify(typeList);
  const call = INVOCATIONS[invocation](entry);
  return `import 'dart:async' as __codebro_async;
import 'dart:convert' as __codebro_convert;

${nodeSource(code)}
${code}

const List<String> __codebroTypes = ${types};

dynamic __codebroTypedArg(dynamic value, String type) {
  switch (type) {
${typedArgCases(typeList)}
    default: return __codebroConvert(value);
  }
}

dynamic __codebroArg(dynamic value, String type) {
  final optional = type.endsWith('?');
  final base = optional ? type.substring(0, type.length - 1) : type;
  if (value == null) return null;
  if (base == 'ListNode') return __codebroListNode(value);
  if (base == 'TreeNode') return __codebroTreeNode(value);
  if (base.startsWith('List<') && base.endsWith('>') && (base.contains('ListNode') || base.contains('TreeNode'))) {
    final inner = base.substring(5, base.length - 1);
    return (value as List).map((item) => __codebroArg(item, inner)).toList();
  }
  if (base.startsWith('List<') && base.endsWith('>')) return __codebroTypedArg(value, base);
  return __codebroConvert(value);
}

ListNode? __codebroListNode(dynamic value) {
  if (value is! Map) return null;
  final values = <int>[];
  final seen = <dynamic>{};
  dynamic node = value;
  while (node != null && node is Map && seen.add(node)) {
    values.add((node['val'] as num).toInt());
    node = node['next'];
  }
  ListNode? head;
  for (final item in values.reversed) {
    head = ListNode(item, head);
  }
  return head;
}

TreeNode? __codebroTreeNode(dynamic value) {
  if (value is! Map) return null;
  final node = TreeNode((value['val'] as num).toInt());
  node.left = __codebroTreeNode(value['left']);
  node.right = __codebroTreeNode(value['right']);
  return node;
}

List<int> __codebroListNodeValues(ListNode? head) {
  final values = <int>[];
  final seen = <ListNode>{};
  var node = head;
  while (node != null && seen.add(node)) {
    values.add(node.val);
    node = node.next;
  }
  return values;
}

List<int?> __codebroTreeNodeValues(TreeNode? root) {
  final values = <int?>[];
  final queue = <TreeNode?>[root];
  for (var head = 0; head < queue.length; head++) {
    final node = queue[head];
    if (node == null) {
      values.add(null);
      continue;
    }
    values.add(node.val);
    queue.add(node.left);
    queue.add(node.right);
  }
  while (values.isNotEmpty && values.last == null) {
    values.removeLast();
  }
  return values;
}

dynamic __codebroConvert(dynamic value) {
  if (value is Map) {
    final entries = value.map((key, item) => MapEntry(key.toString(), __codebroConvert(item)));
    if (entries.values.every((item) => item is int)) return entries.cast<String, int>();
    return entries;
  }
  if (value is List) {
    final items = value.map(__codebroConvert).toList();
    if (items.every((item) => item is int)) return items.cast<int>();
    if (items.every((item) => item is String)) return items.cast<String>();
    if (items.every((item) => item is double)) return items.cast<double>();
    if (items.every((item) => item is bool)) return items.cast<bool>();
    if (items.every((item) => item is List<int>)) return items.cast<List<int>>();
    if (items.every((item) => item is List<String>)) return items.cast<List<String>>();
    if (items.every((item) => item is Map<String, dynamic>)) {
      return items.cast<Map<String, dynamic>>();
    }
    return items;
  }
  return value;
}

String __codebroEncode(dynamic value) {
  if (value is ListNode) return __codebro_convert.jsonEncode(__codebroListNodeValues(value));
  if (value is TreeNode) return __codebro_convert.jsonEncode(__codebroTreeNodeValues(value));
  try {
    return __codebro_convert.jsonEncode(value);
  } catch (_) {
    return value.toString();
  }
}

Future<void> __codebroRunCases() async {
  final cases = __codebro_convert.jsonDecode(
    __codebro_convert.utf8.decode(
      __codebro_convert.base64Decode('${payload}'),
    ),
  ) as List<dynamic>;
  for (final entry in cases) {
    final caseId = entry['caseId'] as String;
    final rawArgs = entry['args'] as List<dynamic>;
    final args = <dynamic>[
      for (var index = 0; index < rawArgs.length; index++)
        __codebroArg(rawArgs[index], index < __codebroTypes.length ? __codebroTypes[index] : ''),
    ];
    print('__CODEBRO_CASE__$caseId');
    final watch = Stopwatch()..start();
    final result = <String, dynamic>{'caseId': caseId};
    try {
      final value = await __codebro_async.Future<dynamic>.value(${call});
      result['ok'] = true;
      result['actual'] = __codebroEncode(value);
    } catch (error, stack) {
      result['ok'] = false;
      result['error'] = error.toString();
      result['stderr'] = stack.toString();
    }
    result['durationMs'] = watch.elapsedMicroseconds / 1000.0;
    print('__CODEBRO_RESULT__' + __codebro_convert.jsonEncode(result));
  }
  print('__CODEBRO_DONE__');
}

void main() {
  __codebroRunCases();
}
`;
}
