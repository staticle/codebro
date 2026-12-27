import type { CaseResult, CaseStatus, TestCase } from '../../types';
import { entryName, formatCaseInput, usesNodeTypes } from '../driver';
import type { ParamSpec, ValueType } from '../driver';
import type { CaseOutcome, HarnessCase } from './protocol';

/* ------------------------------- Value formatting ------------------------------- */

function functionLabel(value: unknown): string {
  const name = (value as { name?: string }).name;
  return `[Function ${name || 'anonymous'}]`;
}

/** JSON text for any value, falling back to String() for circular or BigInt data. */
function toJsonText(value: unknown): string {
  try {
    const json = JSON.stringify(value);
    return json === undefined ? String(value) : json;
  } catch {
    return String(value);
  }
}

/** Type-specific serializers; anything else goes through `toJsonText`. */
const SERIALIZERS: Record<string, (value: unknown) => string> = {
  undefined: () => 'undefined',
  bigint: (value) => String(value),
  number: (value) => String(value),
  function: functionLabel,
  string: (value) => JSON.stringify(value),
};

/** Serializes a JS value into the text form stored in CaseResult.actual. */
export function serializeValue(value: unknown): string {
  const serializer = SERIALIZERS[typeof value];
  return serializer ? serializer(value) : toJsonText(value);
}

function formatErrorValue(error: Error): string {
  return error.stack || `${error.name}: ${error.message}`;
}

/** Type-specific console formatters; anything else goes through `toJsonText`. */
const CONSOLE_FORMATTERS: Record<string, (value: unknown) => string> = {
  string: (value) => String(value),
  undefined: () => 'undefined',
  symbol: (value) => String(value),
  function: functionLabel,
};

/** Formats a console argument the way a terminal would print it. */
export function formatConsoleArg(value: unknown): string {
  if (value instanceof Error) return formatErrorValue(value);
  const formatter = CONSOLE_FORMATTERS[typeof value];
  return formatter ? formatter(value) : toJsonText(value);
}

/** Formats anything thrown by user code or the runtime. */
export function formatError(error: unknown): string {
  if (error instanceof Error) return formatErrorValue(error);
  if (typeof error === 'string') return error;
  return toJsonText(error);
}

/* ------------------------------- Result comparison ------------------------------- */

const QUOTE_PAIRS: Record<string, string> = { '"': '"', "'": "'" };

function stripSurroundingQuotes(text: string): string {
  if (text.length < 2) return text;
  const first = text[0];
  const last = text[text.length - 1];
  return QUOTE_PAIRS[first] === last ? text.slice(1, -1) : text;
}

function isObject(value: unknown): value is object {
  return typeof value === 'object' && value !== null;
}

function normalizeObject(value: object): Record<string, unknown> {
  const entries = Object.entries(value as Record<string, unknown>);
  return Object.fromEntries(entries.map(([key, entry]) => [key, normalizeValue(entry)]));
}

function normalizeValue(value: unknown): unknown {
  if (typeof value === 'string') return stripSurroundingQuotes(value.trim());
  if (Array.isArray(value)) return value.map(normalizeValue);
  return isObject(value) ? normalizeObject(value) : value;
}

/** Turns raw output text into a comparable value: JSON when possible, else a trimmed string. */
function normalizeOutput(text: string): unknown {
  const trimmed = text.trim();
  if (!trimmed) return '';
  if (trimmed === 'undefined') return undefined;
  try {
    return normalizeValue(JSON.parse(trimmed) as unknown);
  } catch {
    return stripSurroundingQuotes(trimmed).trim();
  }
}

function numbersEqual(actual: number, expected: number): boolean {
  if (Number.isNaN(actual) && Number.isNaN(expected)) return true;
  if (actual === expected) return true;
  const scale = Math.max(1, Math.abs(actual), Math.abs(expected));
  return Math.abs(actual - expected) <= 1e-9 * scale;
}

function arraysEqual(actual: unknown[], expected: unknown[]): boolean {
  return (
    actual.length === expected.length &&
    actual.every((value, index) => valuesEqual(value, expected[index]))
  );
}

function objectsEqual(actual: object, expected: object): boolean {
  const actualEntries = actual as Record<string, unknown>;
  const expectedEntries = expected as Record<string, unknown>;
  const keys = Object.keys(actualEntries);
  return (
    keys.length === Object.keys(expectedEntries).length &&
    keys.every(
      (key) => key in expectedEntries && valuesEqual(actualEntries[key], expectedEntries[key]),
    )
  );
}

type ValueKind = 'number' | 'array' | 'object' | 'other';

function kindOf(value: unknown): ValueKind {
  if (Array.isArray(value)) return 'array';
  if (isObject(value)) return 'object';
  return typeof value === 'number' ? 'number' : 'other';
}

/** One comparator per value kind; mismatched kinds never compare equal. */
const COMPARATORS: Record<ValueKind, (actual: unknown, expected: unknown) => boolean> = {
  number: (actual, expected) => numbersEqual(actual as number, expected as number),
  array: (actual, expected) => arraysEqual(actual as unknown[], expected as unknown[]),
  object: (actual, expected) => objectsEqual(actual as object, expected as object),
  other: (actual, expected) => Object.is(actual, expected),
};

/** Deep equality with array/object support and a small numeric tolerance. */
function valuesEqual(actual: unknown, expected: unknown): boolean {
  const kind = kindOf(actual);
  return kind === kindOf(expected) ? COMPARATORS[kind](actual, expected) : false;
}

/** Compares serialized actual output with a TestCase's expected text. */
export function outputsMatch(actual: string, expected: string): boolean {
  return valuesEqual(normalizeOutput(actual), normalizeOutput(expected));
}

const STATUS_SEVERITY: Record<CaseStatus, number> = { pass: 0, fail: 1, error: 2, timeout: 3 };

/** Worst status across cases; `pass` only when every case passed. */
export function overallStatus(cases: CaseResult[]): CaseStatus {
  if (!cases.length) return 'error';
  return cases.reduce<CaseStatus>(
    (worst, result) => (STATUS_SEVERITY[result.status] > STATUS_SEVERITY[worst] ? result.status : worst),
    'pass',
  );
}

/** Small helper for per-case error results (compile errors, timeouts, crashes). */
export function errorCaseResult(
  testCase: TestCase,
  message: string,
  status: CaseStatus = 'error',
): CaseResult {
  return {
    caseId: testCase.id,
    status,
    input: formatCaseInput(testCase),
    expected: testCase.expected,
    stdout: '',
    stderr: message,
    durationMs: 0,
  };
}

function outcomeStatus(outcome: CaseOutcome, expected: string): CaseStatus {
  if (!outcome.ok) return 'error';
  return outputsMatch(outcome.actual ?? '', expected) ? 'pass' : 'fail';
}

function outcomeStderr(outcome: CaseOutcome): string | undefined {
  return [outcome.error, outcome.stderr].filter(Boolean).join('\n') || undefined;
}

/** Maps a worker outcome onto the public CaseResult, comparing against the expected output. */
export function caseResultFromOutcome(testCase: TestCase, outcome: CaseOutcome): CaseResult {
  return {
    caseId: testCase.id,
    status: outcomeStatus(outcome, testCase.expected),
    input: formatCaseInput(testCase),
    expected: testCase.expected,
    actual: outcome.actual,
    stdout: outcome.stdout,
    stderr: outcomeStderr(outcome),
    durationMs: outcome.durationMs,
  };
}

/* ------------------------------- Harness builders ------------------------------- */

interface JsHarnessOptions {
  code: string;
  functionName: string;
}

/**
 * Builds the JS body evaluated with `new Function('__bridge', source)` in the worker.
 * The bridge supplies the cases, console capture and result serialization.
 */
export function buildJsHarness(options: JsHarnessOptions): string {
  const { code, functionName } = options;
  return `
return (async function __codebroMain() {
  var __codebroFn = (function () {
${code}
    if (typeof ${functionName} === 'function') return ${functionName};
    if (typeof Solution === 'function') {
      var __codebroSolution = new Solution();
      if (__codebroSolution && typeof __codebroSolution.${functionName} === 'function') {
        return __codebroSolution.${functionName}.bind(__codebroSolution);
      }
    }
    return undefined;
  })();
  if (typeof __codebroFn !== 'function') {
    throw new Error('Could not find "${functionName}" in your code. Define a function named ${functionName}, or a Solution class with a ${functionName} method.');
  }
  for (var __codebroIndex = 0; __codebroIndex < __bridge.cases.length; __codebroIndex++) {
    var __codebroCase = __bridge.cases[__codebroIndex];
    __bridge.caseStart(__codebroCase.caseId);
    var __codebroStarted = performance.now();
    try {
      var __codebroValue = __codebroFn.apply(null, __codebroCase.args);
      if (__codebroValue && typeof __codebroValue.then === 'function') {
        __codebroValue = await __codebroValue;
      }
      __bridge.caseDone({
        caseId: __codebroCase.caseId,
        ok: true,
        actual: __bridge.serialize(__codebroValue),
        durationMs: performance.now() - __codebroStarted,
      });
    } catch (__codebroError) {
      __bridge.caseDone({
        caseId: __codebroCase.caseId,
        ok: false,
        error: __bridge.errorText(__codebroError),
        durationMs: performance.now() - __codebroStarted,
      });
    }
  }
})();
`;
}

interface JsProgramOptions {
  code: string;
  functionName: string;
  cases: HarnessCase[];
}

/**
 * Builds a standalone JavaScript program for the editor and the debugger: the
 * case bridge and the runner come first, the solution sits at the bottom and
 * the runner is called after it. The worker keeps `buildJsHarness`, which
 * streams through the worker's own bridge instead of console markers.
 */
export function buildJsProgram({ code, functionName, cases }: JsProgramOptions): string {
  const payload = JSON.stringify(JSON.stringify(cases));
  return `const __codebroCases = JSON.parse(${payload});

function __codebroSerialize(value) {
  if (value === undefined) return 'undefined';
  try {
    return JSON.stringify(value) ?? String(value);
  } catch {
    return String(value);
  }
}

function __codebroErrorText(error) {
  return (error && error.stack) || String(error);
}

function __codebroCaseStart(caseId) {
  console.log('__CODEBRO_CASE__' + caseId);
}

function __codebroCaseDone(record) {
  console.log('__CODEBRO_RESULT__' + JSON.stringify(record));
}

/**
 * Resolves an optional name from this program's scope. A direct eval avoids a
 * static reference to a name that may not exist, which would make the editor's
 * language server flag this generated driver instead of the learner's code.
 */
function __codebroLookup(name) {
  try {
    return eval(name);
  } catch (error) {
    return undefined;
  }
}

async function __codebroMain() {
  const solutionCtor = __codebroLookup('Solution');
  const solution = typeof solutionCtor === 'function' ? new solutionCtor() : null;
  const direct = __codebroLookup('${functionName}');
  const fn =
    typeof direct === 'function'
      ? direct
      : solution && typeof solution.${functionName} === 'function'
        ? solution.${functionName}.bind(solution)
        : undefined;
  if (typeof fn !== 'function') {
    throw new Error('Could not find "${functionName}" in your code.');
  }
  for (const testCase of __codebroCases) {
    __codebroCaseStart(testCase.caseId);
    const started = performance.now();
    try {
      let value = fn(...testCase.args);
      if (value && typeof value.then === 'function') value = await value;
      __codebroCaseDone({
        caseId: testCase.caseId,
        ok: true,
        actual: __codebroSerialize(value),
        durationMs: performance.now() - started,
      });
    } catch (error) {
      __codebroCaseDone({
        caseId: testCase.caseId,
        ok: false,
        error: __codebroErrorText(error),
        durationMs: performance.now() - started,
      });
    }
  }
}

${code}

__codebroMain();
`;
}

interface PythonHarnessOptions {
  code: string;
  functionName: string;
  cases: HarnessCase[];
  /** The problem's parameter types; node arguments convert to node objects. */
  params?: ParamSpec[];
  /** The problem's return type; node returns convert back to array form. */
  returns?: ValueType;
}

/* --------------------------------- Node support --------------------------------- */

const PYTHON_LIST_NODE = `class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next`;

const PYTHON_TREE_NODE = `class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right`;

/** LeetCode's node converters: dict chains in, array forms out. */
const PYTHON_NODE_HELPERS = `def __codebro_list_node(value):
    if value is None:
        return None
    return ListNode(value['val'], __codebro_list_node(value['next']))


def __codebro_tree_node(value):
    if value is None:
        return None
    return TreeNode(value['val'], __codebro_tree_node(value['left']), __codebro_tree_node(value['right']))


def __codebro_list_json(value):
    values = []
    while value is not None:
        values.append(value.val)
        value = value.next
    return values


def __codebro_tree_json(root):
    if root is None:
        return []
    values = []
    queue = [root]
    while queue:
        node = queue.pop(0)
        if node is None:
            values.append(None)
            continue
        values.append(node.val)
        queue.append(node.left)
        queue.append(node.right)
    while values and values[-1] is None:
        values.pop()
    return values


def __codebro_output(value):
    if isinstance(value, ListNode):
        return __codebro_list_json(value)
    if isinstance(value, TreeNode):
        return __codebro_tree_json(value)
    return value`;

/** One conversion line per node-typed parameter; empty when there are none. */
function pythonArgConversion(params: ParamSpec[] | undefined): string {
  const lines: string[] = [];
  (params ?? []).forEach((param, index) => {
    if (param.type === 'ListNode') {
      lines.push(`__codebro_result[${index}] = __codebro_list_node(__codebro_result[${index}])`);
    } else if (param.type === 'TreeNode') {
      lines.push(`__codebro_result[${index}] = __codebro_tree_node(__codebro_result[${index}])`);
    } else if (param.type === 'ListNode[]') {
      lines.push(`__codebro_result[${index}] = [__codebro_list_node(item) for item in __codebro_result[${index}]]`);
    } else if (param.type === 'TreeNode[]') {
      lines.push(`__codebro_result[${index}] = [__codebro_tree_node(item) for item in __codebro_result[${index}]]`);
    }
  });
  if (!lines.length) return '';
  return `def __codebro_convert_args(__codebro_args):
    __codebro_result = list(__codebro_args)
${lines.map((line) => `    ${line}`).join('\n')}
    return __codebro_result`;
}

/**
 * The node classes and converters a problem needs, above the user's code so
 * annotations like `head: ListNode` resolve. A class the user defines wins.
 */
function pythonNodePrelude(params: ParamSpec[] | undefined, code: string): string {
  const parts: string[] = [];
  if (!/\bclass\s+ListNode\b/.test(code)) parts.push(PYTHON_LIST_NODE);
  if (!/\bclass\s+TreeNode\b/.test(code)) parts.push(PYTHON_TREE_NODE);
  parts.push(PYTHON_NODE_HELPERS);
  const conversion = pythonArgConversion(params);
  if (conversion) parts.push(conversion);
  return parts.join('\n\n\n');
}

/** JSON string literals are valid Python string literals for our payloads. */
function pythonString(value: string): string {
  return JSON.stringify(value);
}

/**
 * Builds the Python program run by Pyodide: user code, then a `Solution` driver
 * that prints `__CODEBRO_CASE__<id>` before each case and a
 * `__CODEBRO_RESULT__<json>` line after it. User print() output stays on stdout.
 */
export function buildPythonHarness(options: PythonHarnessOptions): string {
  const { code, functionName, cases, params, returns } = options;
  const entry = entryName('python', functionName);
  const nodeUsage = usesNodeTypes(params, returns);
  const prelude = nodeUsage ? pythonNodePrelude(params, code) : '';
  const conversion = nodeUsage ? pythonArgConversion(params) : '';
  const convertCall = conversion ? '__codebro_args = __codebro_convert_args(__codebro_args)\n        ' : '';
  const output = nodeUsage ? '__codebro_output(__codebro_value)' : '__codebro_value';
  const caseLines = cases
    .map(
      (testCase) =>
        `__codebro_run(${pythonString(testCase.caseId)}, __codebro_json.loads(${pythonString(
          JSON.stringify(testCase.args),
        )}))`,
    )
    .join('\n');

  return `import json as __codebro_json
import time as __codebro_time
import traceback as __codebro_traceback

# LeetCode's judge pre-imports a broad stdlib surface and the corpus leans on
# it: solutions call \`bisect_left\` without importing \`bisect\` and \`reduce(xor,
# nums)\` without importing \`operator\`. Importing the modules alone leaves those
# names unbound and the solution fails with a NameError that has nothing to do
# with its algorithm, so mirror the judge's star-imports here.
import bisect
import collections
import functools
import heapq
import itertools
import math
import random
import re
import string
# \`typing\` goes first because it also exports \`Counter\`, and \`typing.Counter\` is
# an alias that cannot be instantiated — it must not win the name.
try:
    from typing import *
except Exception:
    pass
from collections import *
from functools import *
from operator import *
from bisect import *
from heapq import *
from math import *
from string import *
# \`itertools\` goes last: solutions mean \`itertools.count\` by \`count\`, and
# \`operator.count\` would otherwise win the name.
from itertools import *
# \`math\` and \`operator\` both export a two-argument \`pow\` that shadows the
# builtin's three-argument form, which modular-exponentiation solutions call.
from builtins import pow


${prelude}

${code}


def __codebro_serialize(__codebro_value):
    try:
        return __codebro_json.dumps(__codebro_value, default=str)
    except Exception:
        return __codebro_json.dumps(str(__codebro_value))


def __codebro_run(__codebro_case_id, __codebro_args):
    print("__CODEBRO_CASE__" + __codebro_case_id)
    __codebro_started = __codebro_time.perf_counter()
    __codebro_payload = {"caseId": __codebro_case_id}
    try:
        __codebro_solution = Solution()
        __codebro_method = getattr(__codebro_solution, ${pythonString(entry)}, None)
        if __codebro_method is None:
            __codebro_method = getattr(__codebro_solution, ${pythonString(functionName)}, None)
        if __codebro_method is None:
            raise AttributeError("Solution has no ${entry} method")
        ${convertCall}__codebro_value = __codebro_method(*__codebro_args)
        __codebro_payload["ok"] = True
        __codebro_payload["actual"] = __codebro_serialize(${output})
    except Exception as __codebro_error:
        __codebro_payload["ok"] = False
        __codebro_payload["error"] = type(__codebro_error).__name__ + ": " + str(__codebro_error)
        __codebro_payload["stderr"] = __codebro_traceback.format_exc()
    __codebro_payload["durationMs"] = (__codebro_time.perf_counter() - __codebro_started) * 1000.0
    print("__CODEBRO_RESULT__" + __codebro_json.dumps(__codebro_payload))


${caseLines}
`;
}
