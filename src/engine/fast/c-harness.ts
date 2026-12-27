/**
 * C judge harness: parses the user function's signature and generates a `main`
 * that calls it once per test case, printing `__CODEBRO_CASE__`/`__CODEBRO_RESULT__`
 * markers so the worker can attribute output and results to each case.
 *
 * Argument mapping follows the LeetCode C conventions: an array argument is
 * passed as the pointer, and an integer parameter named like a size (e.g.
 * `numsSize`) right after it receives the array length. A parameter left over
 * after all arguments are consumed is treated as an out-parameter (e.g.
 * `int* returnSize`) and its variable is used to serialize pointer returns.
 */
import { entryName, escapeRegExp, listNodeArray, renderLiteral, treeNodeArray } from '../driver';
import type { ValueType } from '../driver';
import type { HarnessCase } from './protocol';

/** One parsed C parameter declaration. */
interface CParam {
  type: string;
  name: string;
}

/** The user function's return type and parameters, parsed from their source. */
interface CSignature {
  returnType: string;
  params: CParam[];
}

type CHarnessResult = { source: string } | { error: string };

interface CHarnessInput {
  code: string;
  functionName: string;
  cases: HarnessCase[];
}

/* ------------------------------- Signature parsing ------------------------------- */

const QUALIFIER_WORDS = new Set([
  'const',
  'volatile',
  'restrict',
  'static',
  'inline',
  'extern',
  'register',
  'auto',
]);

const STORAGE_WORDS = new Set(['static', 'inline', 'extern', 'register', 'auto']);

const INTEGER_WORDS = new Set([
  'bool',
  '_Bool',
  'char',
  'short',
  'int',
  'long',
  'signed',
  'unsigned',
  'size_t',
  'ssize_t',
  'ptrdiff_t',
  'intptr_t',
  'uintptr_t',
  'int8_t',
  'int16_t',
  'int32_t',
  'int64_t',
  'uint8_t',
  'uint16_t',
  'uint32_t',
  'uint64_t',
]);

const UNSIGNED_WORDS = new Set([
  'unsigned',
  'size_t',
  'uintptr_t',
  'uint8_t',
  'uint16_t',
  'uint32_t',
  'uint64_t',
]);

const SIZE_NAME = /^(n|m)$|(size|len|length|count)$/i;


function findClosingParen(text: string, open: number): number {
  let depth = 0;
  for (let index = open; index < text.length; index++) {
    if (text[index] === '(') depth++;
    else if (text[index] === ')' && --depth === 0) return index;
  }
  return -1;
}

/** The type text immediately before a function name, e.g. `static int *`. */
function returnTypeText(code: string, nameIndex: number): string {
  let index = nameIndex;
  while (index > 0 && /[\sA-Za-z0-9_*]/.test(code[index - 1])) index--;
  return code.slice(index, nameIndex).trim();
}

/** Splits a parameter list on top-level commas. */
function splitParams(text: string): string[] {
  const pieces: string[] = [];
  let depth = 0;
  let start = 0;
  for (let index = 0; index < text.length; index++) {
    const char = text[index];
    if (char === '(' || char === '[') depth++;
    else if (char === ')' || char === ']') depth--;
    else if (char === ',' && depth === 0) {
      pieces.push(text.slice(start, index));
      start = index + 1;
    }
  }
  pieces.push(text.slice(start));
  return pieces.map((piece) => piece.trim()).filter(Boolean);
}

function parseParam(piece: string, index: number): CParam | null {
  let text = piece.trim();
  if (!text || text === 'void') return null;
  let pointer = '';
  const arraySuffix = /\[[^\]]*\]\s*$/.exec(text);
  if (arraySuffix) {
    pointer = '*';
    text = text.slice(0, arraySuffix.index).trim();
  }
  const nameMatch = /([A-Za-z_]\w*)\s*$/.exec(text);
  if (!nameMatch) return { type: `${text}${pointer}`, name: `arg${index}` };
  const type = `${text.slice(0, nameMatch.index).trim()}${pointer}`;
  return { type: type || 'int', name: nameMatch[1] };
}

/**
 * Finds the user's function definition (preferred) or declaration and parses it.
 * Calls are ignored, so a recursive call cannot be mistaken for the signature.
 */
function parseSignature(code: string, functionName: string): CSignature | null {
  const pattern = new RegExp(`\\b${escapeRegExp(functionName)}\\s*\\(`, 'g');
  let fallback: CSignature | null = null;
  for (let match = pattern.exec(code); match; match = pattern.exec(code)) {
    const open = match.index + match[0].length - 1;
    const close = findClosingParen(code, open);
    if (close < 0) continue;
    const after = code.slice(close + 1).trimStart();
    if (!after.startsWith('{') && !after.startsWith(';')) continue;
    const signature: CSignature = {
      returnType: returnTypeText(code, match.index),
      params: splitParams(code.slice(open + 1, close))
        .map(parseParam)
        .filter((param): param is CParam => param !== null),
    };
    if (after.startsWith('{')) return signature;
    fallback = fallback ?? signature;
  }
  return fallback;
}

/* --------------------------------- Type helpers --------------------------------- */

function typeWords(type: string): string[] {
  return type
    .replace(/\*/g, ' ')
    .split(/\s+/)
    .filter((word) => word && !QUALIFIER_WORDS.has(word) && !/^(struct|enum|union)$/.test(word));
}

function pointerDepth(type: string): number {
  return (type.match(/\*/g) ?? []).length;
}

function isPointer(type: string): boolean {
  return pointerDepth(type) > 0;
}

function pointeeType(type: string): string {
  return type.replace(/\*\s*$/, '').trim();
}

function isIntegerType(type: string): boolean {
  const words = typeWords(type);
  return words.length > 0 && words.every((word) => INTEGER_WORDS.has(word));
}

function isUnsignedType(type: string): boolean {
  return typeWords(type).some((word) => UNSIGNED_WORDS.has(word));
}

function isFloatingType(type: string): boolean {
  return typeWords(type).some((word) => word === 'float' || word === 'double');
}

function isBooleanType(type: string): boolean {
  const words = typeWords(type);
  return words.length > 0 && words.every((word) => word === 'bool' || word === '_Bool');
}

function isCharType(type: string): boolean {
  const words = typeWords(type);
  return words.length === 1 && words[0] === 'char';
}

function isVoidType(type: string): boolean {
  return typeWords(type).length === 1 && typeWords(type)[0] === 'void';
}

/** The type without storage specifiers, safe for a local variable declaration. */
function declarationType(type: string): string {
  const cleaned = type
    .split(/\s+/)
    .filter((word) => !STORAGE_WORDS.has(word))
    .join(' ')
    .trim();
  return cleaned || 'int';
}

/* --------------------------------- C literals --------------------------------- */

function cString(text: string): string {
  return JSON.stringify(text);
}

function cNumber(value: number, type: string): string {
  if (isFloatingType(type)) return Number.isInteger(value) ? `${value}.0` : String(value);
  return String(Math.trunc(value));
}

function cValue(value: unknown, type: string): string {
  if (typeof value === 'string') return cString(value);
  // A `char*` element is a string: dynamic arrays (`any[]`) hold numbers and
  // booleans too, and those stringify rather than convert to pointers.
  if (isCharType(type) && pointerDepth(type) === 1) {
    if (value === null || value === undefined) return 'NULL';
    return cString(String(value));
  }
  if (typeof value === 'boolean') return isBooleanType(type) ? String(value) : value ? '1' : '0';
  if (typeof value === 'number') return cNumber(value, type);
  if (value === null || value === undefined) return 'NULL';
  return '0';
}

/* ------------------------------- Call generation ------------------------------- */

const NO_ARG = Symbol('no-arg');
type MaybeArg = unknown | typeof NO_ARG;

interface ParamStep {
  statements: string[];
  callArg: string;
  consumedArg: boolean;
  /** Set after an array argument so the next size parameter can use it. */
  arrayLength?: number;
  /** Set after a matrix argument: the generated column-size array. */
  columnSizes?: string;
  /** True when this parameter consumed the pending column-size array. */
  usedColumnSizes?: boolean;
  /** Set for an integer out-parameter, e.g. `returnSize`. */
  outSizeVar?: string;
}

interface CallPlan {
  statements: string[];
  args: string[];
  sizeVar?: string;
}

function isSizeParam(param: CParam, arrayLength: number | undefined): boolean {
  return (
    arrayLength !== undefined &&
    pointerDepth(param.type) === 0 &&
    isIntegerType(param.type) &&
    SIZE_NAME.test(param.name)
  );
}

/** `int* columnSizes` right after a matrix argument. */
function isColumnSizeParam(param: CParam): boolean {
  return (
    pointerDepth(param.type) === 1 &&
    isIntegerType(pointeeType(param.type)) &&
    /col(?:umn)?s?size/i.test(param.name)
  );
}

function planSizeParam(param: CParam, arrayLength: number): ParamStep {
  return {
    statements: [`${declarationType(param.type)} ${param.name} = ${arrayLength};`],
    callArg: param.name,
    consumedArg: false,
  };
}

function planColumnSizeParam(param: CParam, columnSizes: string): ParamStep {
  return {
    statements: [`${declarationType(param.type)} ${param.name} = ${columnSizes};`],
    callArg: param.name,
    consumedArg: false,
    usedColumnSizes: true,
  };
}

/** The driver value type for a C scalar type, for the shared literal templates. */
function driverType(type: string): ValueType {
  if (isFloatingType(type)) return 'double';
  if (isBooleanType(type)) return 'bool';
  if (isCharType(type)) return 'char';
  if (isUnsignedType(type)) return 'long';
  return 'int';
}

/**
 * A matrix argument: one compound literal per row behind a pointer array, plus
 * the column-size array LeetCode's C drivers pass as `int* matrixColSize`.
 */
function planMatrixArg(param: CParam, rows: unknown[][]): ParamStep {
  const base = declarationType(pointeeType(pointeeType(param.type))) || 'int';
  const dataName = `${param.name}_data`;
  const rowType = `${driverType(base)}[]` as ValueType;
  const rowLiterals = rows.map((row) => renderLiteral('c', rowType, row));
  return {
    statements: [
      `${base}* ${dataName}[] = {${rowLiterals.join(', ')}};`,
      `int ${dataName}_cols[] = {${rows.map((row) => row.length).join(', ')}};`,
    ],
    callArg: dataName,
    consumedArg: true,
    arrayLength: rows.length,
    columnSizes: `${dataName}_cols`,
  };
}

function planArrayArg(param: CParam, values: unknown[]): ParamStep {
  const matrix = values.length > 0 && values.every((value) => Array.isArray(value));
  if (matrix) return planMatrixArg(param, values as unknown[][]);
  const dataName = `${param.name}_data`;
  const scalar = pointeeType(param.type);
  // A `char*` parameter is a character array: its elements are chars, not strings.
  const charElements = pointerDepth(param.type) === 1 && isCharType(scalar);
  const elementType = charElements
    ? 'char'
    : // An empty array has no values to inspect: `[].every(...)` is vacuously
      // true, so gate on length and fall back to the schema scalar (int).
      values.length > 0 && values.every((value) => typeof value === 'string')
      ? 'char*'
      : scalar || 'int';
  const literals = values.map((value) =>
    charElements ? renderLiteral('c', 'char', value) : cValue(value, elementType),
  );
  const initializer = literals.length ? literals.join(', ') : '0';
  return {
    statements: [`${elementType} ${dataName}[] = {${initializer}};`],
    callArg: dataName,
    consumedArg: true,
    arrayLength: values.length,
  };
}

/** The node kind of a pointer parameter (`struct ListNode*` -> ListNode). */
function nodeKind(type: string): 'ListNode' | 'TreeNode' | null {
  if (pointerDepth(type) !== 1) return null;
  const pointee = pointeeType(type).replace(/\bstruct\s+/g, '').trim();
  if (pointee === 'ListNode') return 'ListNode';
  if (pointee === 'TreeNode') return 'TreeNode';
  return null;
}

/** Builds a ListNode/TreeNode argument from its node object. */
function planNodeArg(param: CParam, kind: 'ListNode' | 'TreeNode', arg: unknown): ParamStep {
  const values = kind === 'ListNode' ? listNodeArray(arg) : treeNodeArray(arg);
  const numbers = values.map((value) => (value === null ? '0' : String(Math.trunc(Number(value)))));
  const dataName = `${param.name}_data`;
  const statements = [`int ${dataName}[] = {${numbers.length ? numbers.join(', ') : '0'}};`];
  if (kind === 'ListNode') {
    statements.push(
      `struct ListNode* ${param.name} = __cb_list_node(${dataName}, ${values.length});`,
    );
  } else {
    const present = values.map((value) => (value === null ? '0' : '1'));
    statements.push(`int ${dataName}_present[] = {${present.length ? present.join(', ') : '0'}};`);
    statements.push(
      `struct TreeNode* ${param.name} = __cb_tree_node(${dataName}, ${dataName}_present, ${values.length});`,
    );
  }
  return { statements, callArg: param.name, consumedArg: true };
}

function planStringArg(param: CParam, value: string): ParamStep {
  const name = `${param.name}_value`;
  return {
    statements: [`char ${name}[] = ${cString(value)};`],
    callArg: name,
    consumedArg: true,
  };
}

function planPointerScalar(param: CParam, value: number | boolean): ParamStep {
  const pointee = declarationType(pointeeType(param.type));
  const temp = `${param.name}_value`;
  const literal = typeof value === 'number' ? cNumber(value, pointee) : value ? '1' : '0';
  return {
    statements: [`${pointee} ${temp} = ${literal};`, `${declarationType(param.type)} ${param.name} = &${temp};`],
    callArg: param.name,
    consumedArg: true,
  };
}

function planNumberArg(param: CParam, value: number): ParamStep {
  if (isPointer(param.type)) return planPointerScalar(param, value);
  const type = declarationType(param.type);
  return {
    statements: [`${type} ${param.name} = ${cNumber(value, type)};`],
    callArg: param.name,
    consumedArg: true,
  };
}

function planBooleanArg(param: CParam, value: boolean): ParamStep {
  if (isPointer(param.type)) return planPointerScalar(param, value);
  const type = declarationType(param.type);
  const literal = isBooleanType(type) ? String(value) : value ? '1' : '0';
  return {
    statements: [`${type} ${param.name} = ${literal};`],
    callArg: param.name,
    consumedArg: true,
  };
}

function planOutParam(param: CParam): ParamStep {
  const type = declarationType(param.type);
  if (!isPointer(param.type)) {
    return { statements: [`${type} ${param.name} = {0};`], callArg: param.name, consumedArg: false };
  }
  const pointee = declarationType(pointeeType(param.type));
  return {
    statements: [`${pointee} ${param.name} = {0};`],
    callArg: `&${param.name}`,
    consumedArg: false,
    ...(isIntegerType(pointee) ? { outSizeVar: param.name } : {}),
  };
}

function planFallbackArg(param: CParam, hasArg: boolean): ParamStep {
  const type = declarationType(param.type);
  const initializer = isPointer(type) ? 'NULL' : '{0}';
  return {
    statements: [`${type} ${param.name} = ${initializer};`],
    callArg: param.name,
    consumedArg: hasArg,
  };
}

/** Scalar and string arguments, once size/out-parameter handling is done. */
function planScalarArg(param: CParam, arg: MaybeArg): ParamStep {
  if (typeof arg === 'string' && isCharType(param.type) && pointerDepth(param.type) === 1) {
    return planStringArg(param, arg);
  }
  // A bare `char` takes one character: `{0}` is not a valid char initializer.
  if (typeof arg === 'string' && isCharType(param.type) && pointerDepth(param.type) === 0) {
    return {
      statements: [`${declarationType(param.type)} ${param.name} = ${renderLiteral('c', 'char', arg)};`],
      callArg: param.name,
      consumedArg: true,
    };
  }
  // A `char*` is C's spelling of a dynamic value: its JSON text, one string.
  if (isCharType(param.type) && pointerDepth(param.type) === 1 && arg !== null && typeof arg === 'object') {
    return {
      statements: [`char ${param.name}_value[] = ${renderLiteral('c', 'any', arg)};`],
      callArg: `${param.name}_value`,
      consumedArg: true,
    };
  }
  if (typeof arg === 'number') return planNumberArg(param, arg);
  if (typeof arg === 'boolean') return planBooleanArg(param, arg);
  return planFallbackArg(param, true);
}

/** Plans the declarations and call arguments for one parameter. */
function planParam(
  param: CParam,
  arg: MaybeArg,
  arrayLength: number | undefined,
  columnSizes: string | undefined,
): ParamStep {
  if (columnSizes !== undefined && isColumnSizeParam(param)) {
    return planColumnSizeParam(param, columnSizes);
  }
  if (arrayLength !== undefined && isSizeParam(param, arrayLength)) {
    return planSizeParam(param, arrayLength);
  }
  if (arg === NO_ARG) return planOutParam(param);
  const kind = nodeKind(param.type);
  if (kind && arg !== null && typeof arg === 'object') return planNodeArg(param, kind, arg);
  if (Array.isArray(arg) && isPointer(param.type)) return planArrayArg(param, arg);
  return planScalarArg(param, arg);
}

function planCall(signature: CSignature, args: unknown[]): CallPlan {
  const statements: string[] = [];
  const callArgs: string[] = [];
  let argIndex = 0;
  let arrayLength: number | undefined;
  let columnSizes: string | undefined;
  let sizeVar: string | undefined;
  for (const param of signature.params) {
    const arg: MaybeArg = argIndex < args.length ? args[argIndex] : NO_ARG;
    const step = planParam(param, arg, arrayLength, columnSizes);
    statements.push(...step.statements);
    callArgs.push(step.callArg);
    if (step.consumedArg) argIndex++;
    arrayLength = step.arrayLength;
    if (step.columnSizes !== undefined) columnSizes = step.columnSizes;
    else if (step.usedColumnSizes) columnSizes = undefined;
    if (step.outSizeVar) sizeVar = step.outSizeVar;
  }
  return { statements, args: callArgs, sizeVar };
}

/* ------------------------------ Return serialization ------------------------------ */

interface Serializer {
  ok: boolean;
  code: string[];
  error?: string;
}

const UNSUPPORTED_RETURN = 'The harness cannot serialize this return type yet.';

function intArraySerializer(sizeVar: string | undefined): Serializer {
  if (!sizeVar) {
    return {
      ok: false,
      code: [],
      error: 'The function returns a pointer, but its signature has no integer out-parameter to size it.',
    };
  }
  return {
    ok: true,
    code: [
      'if (__cb_ret == NULL) { printf("null"); }',
      'else {',
      '  int __cb_i; printf("[");',
      `  for (__cb_i = 0; __cb_i < (int)(${sizeVar}); __cb_i++) {`,
      '    if (__cb_i) printf(",");',
      '    printf("%lld", (long long)__cb_ret[__cb_i]);',
      '  }',
      '  printf("]");',
      '}',
    ],
  };
}

function boolArraySerializer(sizeVar: string | undefined): Serializer {
  if (!sizeVar) return intArraySerializer(sizeVar);
  return {
    ok: true,
    code: [
      'if (__cb_ret == NULL) { printf("null"); }',
      'else {',
      '  int __cb_i; printf("[");',
      `  for (__cb_i = 0; __cb_i < (int)(${sizeVar}); __cb_i++) {`,
      '    if (__cb_i) printf(",");',
      '    printf("%s", __cb_ret[__cb_i] ? "true" : "false");',
      '  }',
      '  printf("]");',
      '}',
    ],
  };
}

function doubleArraySerializer(sizeVar: string | undefined): Serializer {
  if (!sizeVar) return intArraySerializer(sizeVar);
  return {
    ok: true,
    code: [
      'if (__cb_ret == NULL) { printf("null"); }',
      'else {',
      '  int __cb_i; printf("[");',
      `  for (__cb_i = 0; __cb_i < (int)(${sizeVar}); __cb_i++) {`,
      '    if (__cb_i) printf(",");',
      '    printf("%.17g", (double)__cb_ret[__cb_i]);',
      '  }',
      '  printf("]");',
      '}',
    ],
  };
}

/** Chooses how to print the return value as JSON, based on the parsed return type. */
function planPointerReturn(type: string, sizeVar: string | undefined): Serializer {
  if (pointerDepth(type) !== 1) return { ok: false, code: [], error: UNSUPPORTED_RETURN };
  const kind = nodeKind(type);
  if (kind === 'ListNode') return { ok: true, code: ['__cb_json_list(__cb_ret);'] };
  if (kind === 'TreeNode') return { ok: true, code: ['__cb_json_tree(__cb_ret);'] };
  if (isCharType(type)) return { ok: true, code: ['__cb_json_string(__cb_ret);'] };
  if (isBooleanType(pointeeType(type))) return boolArraySerializer(sizeVar);
  if (isIntegerType(pointeeType(type))) return intArraySerializer(sizeVar);
  if (isFloatingType(pointeeType(type))) return doubleArraySerializer(sizeVar);
  return { ok: false, code: [], error: UNSUPPORTED_RETURN };
}

function planScalarReturn(type: string): Serializer {
  if (isBooleanType(type)) return { ok: true, code: ['printf("%s", __cb_ret ? "true" : "false");'] };
  if (isFloatingType(type)) return { ok: true, code: ['printf("%.17g", (double)__cb_ret);'] };
  if (isUnsignedType(type)) return { ok: true, code: ['printf("%llu", (unsigned long long)__cb_ret);'] };
  if (isIntegerType(type)) return { ok: true, code: ['printf("%lld", (long long)__cb_ret);'] };
  return { ok: false, code: [], error: UNSUPPORTED_RETURN };
}

function planReturn(returnType: string, sizeVar: string | undefined): Serializer {
  const type = declarationType(returnType);
  if (isVoidType(type)) return { ok: true, code: ['printf("null");'] };
  if (isPointer(type)) return planPointerReturn(type, sizeVar);
  return planScalarReturn(type);
}

/* -------------------------------- Program assembly -------------------------------- */

const PRELUDE = `#include <ctype.h>
#include <limits.h>
#include <math.h>
#include <stdbool.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static void __cb_json_string(const char* __cb_value) {
  const unsigned char* __cb_p;
  if (__cb_value == NULL) { printf("null"); return; }
  printf("\\"");
  for (__cb_p = (const unsigned char*)__cb_value; *__cb_p; __cb_p++) {
    unsigned char __cb_c = *__cb_p;
    if (__cb_c == '"' || __cb_c == '\\\\') { printf("\\\\%c", __cb_c); }
    else if (__cb_c == '\\n') { printf("\\\\n"); }
    else if (__cb_c == '\\r') { printf("\\\\r"); }
    else if (__cb_c == '\\t') { printf("\\\\t"); }
    else if (__cb_c < 0x20) { printf("\\\\u%04x", __cb_c); }
    else { putchar(__cb_c); }
  }
  printf("\\"");
}

static void __cb_start_case(const char* __cb_id) {
  printf("\\n__CODEBRO_CASE__%s\\n", __cb_id);
  fprintf(stderr, "\\n__CODEBRO_CASE__%s\\n", __cb_id);
}

static void __cb_end_case(void) {
  fprintf(stderr, "\\n__CODEBRO_END__\\n");
}
`;

/** LeetCode's node structs, for problems that declare ListNode/TreeNode parameters. */
const C_LIST_NODE = `struct ListNode { int val; struct ListNode* next; };
`;

const C_TREE_NODE = `struct TreeNode { int val; struct TreeNode* left; struct TreeNode* right; };
`;

const C_NODE_HELPERS = `static struct ListNode* __cb_list_node(const int* __cb_values, int __cb_length) {
  struct ListNode* __cb_head = NULL;
  int __cb_index;
  for (__cb_index = __cb_length - 1; __cb_index >= 0; __cb_index--) {
    struct ListNode* __cb_node = (struct ListNode*)malloc(sizeof(struct ListNode));
    if (__cb_node == NULL) { return NULL; }
    __cb_node->val = __cb_values[__cb_index];
    __cb_node->next = __cb_head;
    __cb_head = __cb_node;
  }
  return __cb_head;
}

static struct TreeNode* __cb_tree_node(const int* __cb_values, const int* __cb_present, int __cb_length) {
  struct TreeNode** __cb_queue;
  struct TreeNode* __cb_root;
  int __cb_head = 0;
  int __cb_count = 0;
  int __cb_index = 1;
  if (__cb_length == 0 || !__cb_present[0]) { return NULL; }
  __cb_root = (struct TreeNode*)calloc(1, sizeof(struct TreeNode));
  if (__cb_root == NULL) { return NULL; }
  __cb_root->val = __cb_values[0];
  __cb_queue = (struct TreeNode**)malloc(sizeof(struct TreeNode*) * (size_t)(__cb_length * 2 + 2));
  if (__cb_queue == NULL) { return __cb_root; }
  __cb_queue[__cb_count++] = __cb_root;
  while (__cb_head < __cb_count && __cb_index < __cb_length) {
    struct TreeNode* __cb_node = __cb_queue[__cb_head++];
    struct TreeNode** __cb_sides[2];
    int __cb_side;
    __cb_sides[0] = &__cb_node->left;
    __cb_sides[1] = &__cb_node->right;
    for (__cb_side = 0; __cb_side < 2 && __cb_index < __cb_length; __cb_side++) {
      if (__cb_present[__cb_index]) {
        struct TreeNode* __cb_child = (struct TreeNode*)calloc(1, sizeof(struct TreeNode));
        if (__cb_child == NULL) { break; }
        __cb_child->val = __cb_values[__cb_index];
        *__cb_sides[__cb_side] = __cb_child;
        __cb_queue[__cb_count++] = __cb_child;
      }
      __cb_index++;
    }
  }
  free(__cb_queue);
  return __cb_root;
}

static void __cb_json_list(struct ListNode* __cb_head) {
  struct ListNode* __cb_node;
  int __cb_first = 1;
  printf("[");
  for (__cb_node = __cb_head; __cb_node != NULL; __cb_node = __cb_node->next) {
    if (!__cb_first) { printf(","); }
    __cb_first = 0;
    printf("%d", __cb_node->val);
  }
  printf("]");
}

static void __cb_json_tree(struct TreeNode* __cb_root) {
  struct TreeNode** __cb_queue;
  int __cb_capacity = 64;
  int __cb_count = 0;
  int __cb_head = 0;
  int __cb_last = -1;
  int __cb_index;
  if (__cb_root == NULL) { printf("null"); return; }
  __cb_queue = (struct TreeNode**)malloc(sizeof(struct TreeNode*) * (size_t)__cb_capacity);
  if (__cb_queue == NULL) { printf("null"); return; }
  __cb_queue[__cb_count++] = __cb_root;
  while (__cb_head < __cb_count) {
    struct TreeNode* __cb_node = __cb_queue[__cb_head++];
    if (__cb_node != NULL) {
      __cb_last = __cb_head - 1;
      if (__cb_count + 2 > __cb_capacity) {
        struct TreeNode** __cb_grown;
        __cb_capacity *= 2;
        __cb_grown = (struct TreeNode**)realloc(__cb_queue, sizeof(struct TreeNode*) * (size_t)__cb_capacity);
        if (__cb_grown == NULL) { break; }
        __cb_queue = __cb_grown;
      }
      __cb_queue[__cb_count++] = __cb_node->left;
      __cb_queue[__cb_count++] = __cb_node->right;
    }
  }
  printf("[");
  for (__cb_index = 0; __cb_index <= __cb_last; __cb_index++) {
    if (__cb_index) { printf(","); }
    if (__cb_queue[__cb_index] == NULL) { printf("null"); }
    else { printf("%d", __cb_queue[__cb_index]->val); }
  }
  printf("]");
  free(__cb_queue);
}
`;

/** The prelude plus the node structs the user's code does not already declare. */
function preludeFor(code: string, functionName: string, signature: CSignature): string {
  // The template uses `struct ListNode*` in its signature; only a definition
  // (`struct ListNode {`) means the user brought their own.
  const listNode = /\bstruct\s+ListNode\s*\{/.test(code) ? '' : C_LIST_NODE;
  const treeNode = /\bstruct\s+TreeNode\s*\{/.test(code) ? '' : C_TREE_NODE;
  // A prototype lets the generated driver sit above the solution in the
  // editor: `main` calls the user's function before its definition.
  const prototype = `${signature.returnType} ${functionName}(${signature.params
    .map((param) => `${param.type} ${param.name}`)
    .join(', ')});`;
  return `${PRELUDE}\n${listNode}${treeNode}${prototype}\n`;
}

function returnDeclaration(functionName: string, signature: CSignature, args: string[]): string {
  const call = `${functionName}(${args.join(', ')})`;
  if (isVoidType(signature.returnType)) return `  ${call};`;
  return `  ${declarationType(signature.returnType)} __cb_ret = ${call};`;
}

function resultLines(caseId: string, serializer: Serializer): string[] {
  const id = cString(caseId);
  const lines = [
    `  printf("\\n__CODEBRO_RESULT__{\\"caseId\\":");`,
    `  __cb_json_string(${id});`,
  ];
  if (!serializer.ok) {
    return [
      ...lines,
      '  printf(",\\"ok\\":false,\\"error\\":");',
      `  __cb_json_string(${cString(serializer.error ?? UNSUPPORTED_RETURN)});`,
      '  printf("}\\n");',
    ];
  }
  return [
    ...lines,
    '  printf(",\\"ok\\":true,\\"actual\\":");',
    ...serializer.code.map((line) => `  ${line}`),
    '  printf("}\\n");',
  ];
}

function buildCaseBlock(functionName: string, testCase: HarnessCase, signature: CSignature): string[] {
  const plan = planCall(signature, testCase.args);
  const serializer = planReturn(signature.returnType, plan.sizeVar);
  return [
    `/* case ${testCase.caseId.replace(/\*\//g, '* /')} */`,
    `__cb_start_case(${cString(testCase.caseId)});`,
    '{',
    ...plan.statements.map((statement) => `  ${statement}`),
    returnDeclaration(functionName, signature, plan.args),
    ...resultLines(testCase.caseId, serializer),
    '}',
    '__cb_end_case();',
  ];
}

/** Builds the complete C program: prelude, user code, then the case driver. */
export function buildCHarness(input: CHarnessInput): CHarnessResult {
  const functionName = entryName('c', input.functionName);
  const signature = parseSignature(input.code, functionName);
  if (!signature) {
    return {
      error:
        `Could not find a C function named "${functionName}". ` +
        `Define it at file scope, e.g. "int* ${functionName}(int* nums, int numsSize, int target, int* returnSize)".`,
    };
  }
  const blocks = input.cases.map((testCase) => buildCaseBlock(functionName, testCase, signature));
  const main = ['int main(void) {', '  setvbuf(stdout, NULL, _IONBF, 0);', ...blocks.flat(), '  return 0;', '}'];
  return { source: [preludeFor(input.code, functionName, signature), input.code, '', C_NODE_HELPERS, ...main, ''].join('\n') };
}
