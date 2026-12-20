import { entryName, escapeRegExp } from '../driver';
import type { HarnessCase } from './protocol';

interface KotlinProgramInput {
  code: string;
  functionName: string;
  cases: HarnessCase[];
}

interface KotlinParam {
  name: string;
  type: string;
  vararg: boolean;
}

interface KotlinOwner {
  name: string;
  kind: 'class' | 'object';
}

interface KotlinTarget {
  owner: KotlinOwner | null;
  params: KotlinParam[];
}

/* ----------------------------- Kotlin source scanning ----------------------------- */

/**
 * End offset of a quoted literal starting at `start`, or the end of the source
 * when it is unterminated. A newline ends a malformed char literal.
 */
function quotedEnd(source: string, start: number, quote: string): number {
  let i = start + 1;
  while (i < source.length) {
    if (source[i] === '\\') {
      i += 2;
      continue;
    }
    if (source[i] === quote) return i + 1;
    if (source[i] === '\n' && quote === "'") return i;
    i++;
  }
  return source.length;
}

function commentEnd(source: string, start: number): number {
  if (source[start + 1] === '/') {
    const newline = source.indexOf('\n', start);
    return newline < 0 ? source.length : newline;
  }
  if (source[start + 1] !== '*') return start;
  const close = source.indexOf('*/', start + 2);
  return close < 0 ? source.length : close + 2;
}

function doubleQuotedEnd(source: string, start: number): number {
  if (!source.startsWith('"""', start)) return quotedEnd(source, start, '"');
  const close = source.indexOf('"""', start + 3);
  return close < 0 ? source.length : close + 3;
}

const LITERAL_ENDERS: Record<string, (source: string, start: number) => number> = {
  '/': commentEnd,
  '"': doubleQuotedEnd,
  "'": (source, start) => quotedEnd(source, start, "'"),
};

/**
 * End offset of the comment or string literal starting at `start`, or `start`
 * when the character there opens neither. Used to blank literals before any
 * structural scan, so braces and keywords inside them cannot confuse it.
 */
function literalEnd(source: string, start: number): number {
  return LITERAL_ENDERS[source[start]]?.(source, start) ?? start;
}

/** Comments and literals replaced by spaces, keeping every other offset stable. */
function maskKotlin(source: string): string {
  const out = source.split('');
  let i = 0;
  while (i < source.length) {
    const end = literalEnd(source, i);
    if (end === i) {
      i++;
      continue;
    }
    for (let j = i; j < end; j++) if (out[j] !== '\n') out[j] = ' ';
    i = end;
  }
  return out.join('');
}

const CLOSERS: Record<string, string> = { '(': ')', '[': ']', '{': '}' };

/** Offset of the delimiter matching the opener at `open`, or -1. */
function matchingDelimiter(masked: string, open: number): number {
  const opener = masked[open];
  const closer = CLOSERS[opener];
  if (!closer) return -1;
  let depth = 0;
  for (let i = open; i < masked.length; i++) {
    if (masked[i] === opener) depth++;
    else if (masked[i] === closer && --depth === 0) return i;
  }
  return -1;
}

const OPENERS = new Set(['(', '[', '{', '<']);
const CLOSER_CHARS = new Set([')', ']', '}', '>']);

/** Splits on a separator that appears outside parentheses, brackets, braces and generics. */
function splitTopLevel(text: string, separator: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (OPENERS.has(char)) depth++;
    else if (CLOSER_CHARS.has(char)) depth--;
    else if (char === separator && depth === 0) {
      parts.push(text.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(text.slice(start));
  return parts;
}

/** Index of `token` at the top level of `text`, or -1. */
function topLevelIndexOf(text: string, token: string): number {
  const before = splitTopLevel(text, token);
  return before.length < 2 ? -1 : before[0].length;
}

/** Text up to the first top-level `token`, or all of it when the token is absent. */
function cutAtTopLevel(text: string, token: string): string {
  const index = topLevelIndexOf(text, token);
  return index < 0 ? text : text.slice(0, index);
}


/** Offset of the first `fun <name>(` declaration, or -1. */
function findFunction(masked: string, functionName: string): number {
  const pattern = new RegExp(`\\bfun\\s+(?:<[^>]*>\\s*)?${escapeRegExp(functionName)}\\s*\\(`, 'g');
  const match = pattern.exec(masked);
  return match ? match.index : -1;
}

/** The class or object whose body contains `index`, innermost first. */
function enclosingOwner(masked: string, index: number): KotlinOwner | null {
  const pattern = /\b(class|object|interface)\s+([A-Za-z_]\w*)/g;
  let owner: KotlinOwner | null = null;
  for (let match = pattern.exec(masked); match && match.index < index; match = pattern.exec(masked)) {
    const open = masked.indexOf('{', pattern.lastIndex);
    if (open < 0 || open > index) continue;
    if (matchingDelimiter(masked, open) > index) {
      owner = { name: match[2], kind: match[1] === 'object' ? 'object' : 'class' };
    }
  }
  return owner;
}

function parseParam(segment: string): KotlinParam | null {
  const declaration = cutAtTopLevel(segment, '=');
  const colon = topLevelIndexOf(declaration, ':');
  if (colon < 0) return null;
  const head = declaration.slice(0, colon);
  const type = declaration.slice(colon + 1).trim();
  const name = /([A-Za-z_]\w*)\s*$/.exec(head)?.[1];
  if (!name || !type) return null;
  return { name, type, vararg: /\bvararg\b/.test(head) };
}

function parseParams(masked: string, openParen: number): KotlinParam[] {
  const close = matchingDelimiter(masked, openParen);
  if (close < 0) return [];
  return splitTopLevel(masked.slice(openParen + 1, close), ',')
    .map(parseParam)
    .filter((param): param is KotlinParam => param !== null);
}

function findTarget(masked: string, functionName: string): KotlinTarget | null {
  const index = findFunction(masked, functionName);
  if (index < 0) return null;
  const open = masked.indexOf('(', index);
  return { owner: enclosingOwner(masked, index), params: parseParams(masked, open) };
}

/** Renames a user-defined `main` so the generated driver can own the entry point. */
function renameMain(code: string, masked: string): string {
  const pattern = /\bfun\s+main\s*\(/g;
  let out = '';
  let last = 0;
  for (let match = pattern.exec(masked); match; match = pattern.exec(masked)) {
    out += code.slice(last, match.index) + match[0].replace(/\bmain\b/, '__codebroUserMain');
    last = match.index + match[0].length;
  }
  return out + code.slice(last);
}

/* ------------------------------- Argument adaptation ------------------------------- */

const NUMBER_CONVERSIONS: Record<string, string> = {
  Int: 'toInt',
  Long: 'toLong',
  Short: 'toShort',
  Byte: 'toByte',
  Float: 'toFloat',
  Double: 'toDouble',
};

const LIST_TYPES = /^(?:Mutable)?(?:List|Collection|Iterable|Set|ArrayList)</;
const SET_TYPES = /^(?:Mutable)?Set</;

/** Text between the outermost angle brackets, or '' when the type is not generic. */
function genericArgument(type: string): string {
  const open = type.indexOf('<');
  const close = type.lastIndexOf('>');
  return open >= 0 && close > open ? type.slice(open + 1, close) : '';
}

function nullableConversion(type: string, value: string): string | null {
  if (!type.endsWith('?')) return null;
  const inner = convertExpression(type.slice(0, -1), value);
  return `(if (${value} == null) null else ${inner})`;
}

function collectionMethod(type: string): string {
  if (SET_TYPES.test(type)) return type.startsWith('Mutable') ? 'toMutableSet' : 'toSet';
  return type.startsWith('Mutable') ? 'toMutableList' : 'toList';
}

function collectionConversion(type: string, value: string): string | null {
  const element = genericArgument(type);
  if (!element) return null;
  const items = `(${value} as Array<dynamic>).map { ${convertExpression(element, 'it')} }`;
  if (LIST_TYPES.test(type)) return `(${items}).${collectionMethod(type)}() as ${type}`;
  if (type.startsWith('Array<')) return `(${items}).toTypedArray() as ${type}`;
  return null;
}

const SCALAR_CONVERSIONS: Record<string, (value: string) => string> = {
  String: (value) => `${value} as String`,
  Char: (value) => `(${value} as String).single()`,
  Boolean: (value) => `${value} as Boolean`,
  LongArray: (value) => `(${value} as Array<Number>).map { it.toLong() }.toLongArray()`,
  CharArray: (value) => `(${value} as Array<String>).map { it.single() }.toCharArray()`,
};

function scalarConversion(type: string, value: string): string {
  const numberConversion = NUMBER_CONVERSIONS[type];
  if (numberConversion) return `(${value} as Number).${numberConversion}()`;
  return SCALAR_CONVERSIONS[type]?.(value) ?? value;
}

/**
 * Kotlin expression converting one raw JSON value to the declared parameter
 * type. Unknown types pass the dynamic value through, which Kotlin/JS accepts
 * anywhere a static type is expected.
 */
function convertExpression(rawType: string, value: string): string {
  const type = rawType.replace(/\s+/g, '');
  if (!type) return value;
  if (type === 'ListNode') return `__codebroListNode(${value})`;
  if (type === 'TreeNode') return `__codebroTreeNode(${value})`;
  return (
    nullableConversion(type, value) ?? collectionConversion(type, value) ?? scalarConversion(type, value)
  );
}

const PRIMITIVE_ARRAYS: Record<string, { convert: string; collect: string }> = {
  Int: { convert: '(it as Number).toInt()', collect: 'toIntArray' },
  Long: { convert: '(it as Number).toLong()', collect: 'toLongArray' },
  Short: { convert: '(it as Number).toShort()', collect: 'toShortArray' },
  Byte: { convert: '(it as Number).toByte()', collect: 'toByteArray' },
  Float: { convert: '(it as Number).toFloat()', collect: 'toFloatArray' },
  Double: { convert: '(it as Number).toDouble()', collect: 'toDoubleArray' },
  Boolean: { convert: 'it as Boolean', collect: 'toBooleanArray' },
  Char: { convert: '(it as String).single()', collect: 'toCharArray' },
};

function spreadExpression(type: string, value: string): string {
  const primitive = PRIMITIVE_ARRAYS[type];
  if (primitive) {
    return `*((${value} as Array<dynamic>).map { ${primitive.convert} }.${primitive.collect}())`;
  }
  const items = `(${value} as Array<dynamic>).map { ${convertExpression(type, 'it')} }.toTypedArray()`;
  return `*(${items} as Array<${type}>)`;
}

function callArguments(target: KotlinTarget): string {
  return target.params
    .map((param, index) => {
      const value = `__codebroArgs[${index}]`;
      return param.vararg ? spreadExpression(param.type, value) : convertExpression(param.type, value);
    })
    .join(', ');
}

function callee(target: KotlinTarget, functionName: string): string {
  if (!target.owner) return functionName;
  return target.owner.kind === 'object'
    ? `${target.owner.name}.${functionName}`
    : `${target.owner.name}().${functionName}`;
}

/* -------------------------------- Program assembly -------------------------------- */

/** A JSON string literal is a valid Kotlin string literal once `$` is escaped. */
function kotlinString(value: string): string {
  return JSON.stringify(value).replace(/\$/g, '\\$');
}

/** Kotlin expression reading the cases as JS values through `JSON.parse`. */
function casesExpression(cases: HarnessCase[]): string {
  const js = `JSON.parse(${JSON.stringify(JSON.stringify(cases))})`;
  return `js(${kotlinString(js)})`;
}

/** LeetCode's node classes, for problems that declare ListNode/TreeNode parameters. */
const LIST_NODE_SOURCE = `
class ListNode(var \`val\`: Int = 0) {
    var next: ListNode? = null
}
`;

const TREE_NODE_SOURCE = `
class TreeNode(var \`val\`: Int = 0) {
    var left: TreeNode? = null
    var right: TreeNode? = null
}
`;

/** Node classes the user's code does not already declare. */
function nodeSource(code: string): string {
  const listNode = /\bclass\s+ListNode\b/.test(code) ? '' : LIST_NODE_SOURCE;
  const treeNode = /\bclass\s+TreeNode\b/.test(code) ? '' : TREE_NODE_SOURCE;
  return `${listNode}${treeNode}`;
}

const NODE_HELPERS = `
fun __codebroListNode(__codebroValue: Any?): ListNode? {
    if (__codebroValue == null) return null
    val __codebroValues = mutableListOf<Int>()
    val __codebroSeen = mutableSetOf<Any>()
    var __codebroNode: Any? = __codebroValue
    while (__codebroNode != null && __codebroSeen.add(__codebroNode)) {
        val __codebroItem: dynamic = __codebroNode
        __codebroValues.add(__codebroItem.\`val\`.toString().toDouble().toInt())
        __codebroNode = __codebroItem.next
    }
    var __codebroHead: ListNode? = null
    for (__codebroIndex in __codebroValues.indices.reversed()) {
        val __codebroNode = ListNode(__codebroValues[__codebroIndex])
        __codebroNode.next = __codebroHead
        __codebroHead = __codebroNode
    }
    return __codebroHead
}

fun __codebroTreeNode(__codebroValue: Any?): TreeNode? {
    if (__codebroValue == null) return null
    val __codebroItem: dynamic = __codebroValue
    val __codebroNode = TreeNode(__codebroItem.\`val\`.toString().toDouble().toInt())
    __codebroNode.left = __codebroTreeNode(__codebroItem.left)
    __codebroNode.right = __codebroTreeNode(__codebroItem.right)
    return __codebroNode
}

fun __codebroListNodeJson(__codebroValue: ListNode?): List<Int> {
    val __codebroValues = mutableListOf<Int>()
    val __codebroSeen = mutableSetOf<ListNode>()
    var __codebroNode = __codebroValue
    while (__codebroNode != null && __codebroSeen.add(__codebroNode)) {
        __codebroValues.add(__codebroNode.\`val\`)
        __codebroNode = __codebroNode.next
    }
    return __codebroValues
}

fun __codebroTreeNodeJson(__codebroValue: TreeNode?): List<Int?> {
    val __codebroValues = mutableListOf<Int?>()
    val __codebroQueue = mutableListOf<TreeNode?>(__codebroValue)
    var __codebroHead = 0
    while (__codebroHead < __codebroQueue.size) {
        val __codebroNode = __codebroQueue[__codebroHead++]
        if (__codebroNode == null) {
            __codebroValues.add(null)
            continue
        }
        __codebroValues.add(__codebroNode.\`val\`)
        __codebroQueue.add(__codebroNode.left)
        __codebroQueue.add(__codebroNode.right)
    }
    while (__codebroValues.isNotEmpty() && __codebroValues.last() == null) {
        __codebroValues.removeAt(__codebroValues.size - 1)
    }
    return __codebroValues
}
`;

const BASE_HELPERS = `
fun __codebroPlain(__codebroValue: Any?): Any? = when (__codebroValue) {
    is IntArray -> __codebroValue.toList()
    is LongArray -> __codebroValue.toList()
    is ShortArray -> __codebroValue.toList()
    is ByteArray -> __codebroValue.toList()
    is FloatArray -> __codebroValue.toList()
    is DoubleArray -> __codebroValue.toList()
    is BooleanArray -> __codebroValue.toList()
    is CharArray -> __codebroValue.toList()
    is Long -> __codebroValue.toDouble()
    is Unit -> null
__CODEBRO_NODE_BRANCHES__
    is Array<*> -> {
        val __codebroItems = mutableListOf<Any?>()
        for (__codebroItem in __codebroValue) __codebroItems.add(__codebroPlain(__codebroItem))
        __codebroItems
    }
    is Iterable<*> -> {
        val __codebroItems = mutableListOf<Any?>()
        for (__codebroItem in __codebroValue) __codebroItems.add(__codebroPlain(__codebroItem))
        __codebroItems
    }
    is Map<*, *> -> {
        val __codebroObject = js("({})")
        for ((__codebroKey, __codebroItem) in __codebroValue) __codebroObject[__codebroKey.toString()] = __codebroPlain(__codebroItem)
        __codebroObject
    }
    else -> __codebroValue
}

fun __codebroReport(__codebroCaseId: String, __codebroOk: Boolean, __codebroActual: String, __codebroError: String) {
    val __codebroPayload = js("({})")
    __codebroPayload.caseId = __codebroCaseId
    __codebroPayload.ok = __codebroOk
    if (__codebroOk) __codebroPayload.actual = __codebroActual else __codebroPayload.error = __codebroError
    println("__CODEBRO_RESULT__" + JSON.stringify(__codebroPayload))
}
`;

/** Node helpers are only emitted for problems that use ListNode/TreeNode. */
function runtimeHelpers(hasNodes: boolean): string {
  const branches = hasNodes
    ? '    is ListNode -> __codebroListNodeJson(__codebroValue)\n    is TreeNode -> __codebroTreeNodeJson(__codebroValue)'
    : '';
  return `${hasNodes ? NODE_HELPERS : ''}\n${BASE_HELPERS.replace('__CODEBRO_NODE_BRANCHES__', branches)}`;
}

function caseLoop(cases: HarnessCase[], report: string): string {
  return `
fun main() {
    val __codebroCases: Array<dynamic> = ${casesExpression(cases)}
    for (__codebroCase in __codebroCases) {
        println("__CODEBRO_CASE__" + __codebroCase.caseId)
        ${report}
    }
}
`;
}

function invocationDriver(target: KotlinTarget, functionName: string, cases: HarnessCase[]): string {
  const call = `${callee(target, functionName)}(${callArguments(target)})`;
  return `
fun __codebroInvoke(__codebroArgs: Array<dynamic>): dynamic {
    return ${call}
}
${caseLoop(
  cases,
  `try {
            __codebroReport(__codebroCase.caseId, true, JSON.stringify(__codebroPlain(__codebroInvoke(__codebroCase.args))), "")
        } catch (__codebroError: Throwable) {
            __codebroReport(__codebroCase.caseId, false, "", __codebroError.stackTraceToString())
        }`,
)}
`;
}

function missingDriver(functionName: string, cases: HarnessCase[]): string {
  const message = kotlinString(`Could not find a function named ${functionName} in your Kotlin code.`);
  return caseLoop(cases, `__codebroReport(__codebroCase.caseId, false, "", ${message})`);
}

/**
 * Builds the full Kotlin source compiled for one run: the user's code followed
 * by a driver that calls the problem function once per case, reporting each
 * outcome as a `__CODEBRO_RESULT__` marker line.
 */
export function buildKotlinProgram({ code, functionName, cases }: KotlinProgramInput): string {
  const entry = entryName('kotlin', functionName);
  const masked = maskKotlin(code);
  const source = renameMain(code, masked);
  const target = findTarget(masked, entry);
  const driver = target ? invocationDriver(target, entry, cases) : missingDriver(entry, cases);
  const hasNodes = /\b(?:ListNode|TreeNode)\b/.test(code);
  return `${source}\n${nodeSource(code)}\n${runtimeHelpers(hasNodes)}\n${driver}`;
}
