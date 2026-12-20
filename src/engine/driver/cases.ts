/**
 * Case-level helpers shared by the fast and VM engines: raw argument text (or
 * raw stdin) becomes typed arguments, and typed arguments become the text the
 * guest-side harnesses read.
 */
import type { Problem, TestCase } from '../../types';
import { parseStdinArgs } from './stdin';
import type { ValueType } from './types';
import { paramSpecs } from './types';
import { coerceValue, nodeArray } from './values';

/** Parses a stored argument string as JSON, falling back to the raw text. */
function parseArgText(raw: string): unknown {
  const text = raw.trim();
  if (!text) return '';
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return raw;
  }
}

/**
 * Positional arguments for one case, ordered like problem.params.
 *
 * When the case carries raw stdin, that text is parsed with the parameter type
 * schema instead (multiline literals, matrices, labelled values, ...).
 */
export function parseCaseArgs(problem: Problem, testCase: TestCase): unknown[] {
  const specs = paramSpecs(problem);
  if (testCase.stdin?.trim()) return parseStdinArgs(testCase.stdin, specs);
  const names = problem.params.map((param) => param.name);
  const raw = names.length
    ? names.map((name) => testCase.args[name] ?? '')
    : Object.values(testCase.args);
  return raw.map((text, index) => coerceValue(specs[index]?.type ?? 'any', parseArgText(text)));
}

/** Human-readable form of a case's input for the results list. */
export function formatCaseInput(testCase: TestCase): string {
  if (testCase.stdin?.trim()) return testCase.stdin.trim();
  const entries = Object.entries(testCase.args);
  if (!entries.length) return '';
  return entries.map(([name, value]) => `${name} = ${value}`).join(', ');
}

/**
 * JSON-ready form of one argument: node objects (and arrays of them) flattened
 * back to their array form so language drivers that expect lists keep working.
 */
export function caseValue(type: ValueType, value: unknown): unknown {
  if (type === 'ListNode' || type === 'TreeNode') return nodeArray(type, value);
  if (type === 'ListNode[]' || type === 'TreeNode[]') {
    const node = type.slice(0, -2) as 'ListNode' | 'TreeNode';
    const list = Array.isArray(value) ? value : [];
    return list.map((item) => nodeArray(node, item));
  }
  return value === undefined ? null : value;
}

/** Text stored for one argument in the guest's cases.json. */
export function vmArgText(type: ValueType, value: unknown): string {
  return JSON.stringify(caseValue(type, value));
}
