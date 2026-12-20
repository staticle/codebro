/**
 * One debuggable program per language for the end-to-end suite.
 *
 * Each program has the same shape: `compute(a, b)` assigns `total = a * b + 3`
 * (the breakpoint) and returns it; the entry point calls it with (6, 7) and
 * (2, 5) and prints both results. The tests assert the breakpoint line, the
 * locals, an evaluated expression, the stepped line and the program's output,
 * so a broken adapter shows up as a concrete mismatch instead of a timeout.
 *
 * Line numbers come from markers, not hand-counting, and the file names matter:
 * the Java launcher starts `Solution`, and Kotlin's main class is derived from
 * the file name (`e2e-kotlin.kt` -> `E2e_kotlinKt`).
 */
import type { LanguageId } from '../src/types';

interface ExpectedLocal {
  /** Case-insensitive name; a leading `$` or `_` is ignored. */
  name: string;
  /** Substring the variable's value must contain. */
  value: string;
}

export interface DebugCase {
  language: LanguageId;
  file: string;
  code: string;
  /** Line containing this text is where the breakpoint goes. */
  breakpointMarker: string;
  /** Line containing this text is where one step over lands. */
  nextMarker?: string;
  /** Locals at the breakpoint. */
  locals: ExpectedLocal[];
  /** Locals after one step over. */
  afterStep: ExpectedLocal[];
  evaluate: { expression: string; expected: string };
  /** Program output, for the adapters that forward the debuggee's stdout. */
  output?: string;
}

/** The 1-based line number of the first line containing `needle`. */
export function lineOf(code: string, needle: string): number {
  const lines = code.split('\n');
  const index = lines.findIndex((line) => line.includes(needle));
  if (index < 0) throw new Error(`No line contains ${JSON.stringify(needle)}`);
  return index + 1;
}

const c = [
  '#include <stdio.h>',
  '',
  'int compute(int a, int b) {',
  '    int total = a * b + 3;',
  '    return total;',
  '}',
  '',
  'int main(void) {',
  '    int first = compute(6, 7);',
  '    int second = compute(2, 5);',
  '    printf("%d %d\\n", first, second);',
  '    return 0;',
  '}',
  '',
].join('\n');

const cpp = [
  '#include <iostream>',
  '',
  'int compute(int a, int b) {',
  '    int total = a * b + 3;',
  '    return total;',
  '}',
  '',
  'int main() {',
  '    int first = compute(6, 7);',
  '    int second = compute(2, 5);',
  '    std::cout << first << " " << second << std::endl;',
  '    return 0;',
  '}',
  '',
].join('\n');

const rust = [
  'fn compute(a: i32, b: i32) -> i32 {',
  '    let total = a * b + 3;',
  '    let result = total;',
  '    result',
  '}',
  '',
  'fn main() {',
  '    let first = compute(6, 7);',
  '    let second = compute(2, 5);',
  '    println!("{} {}", first, second);',
  '}',
  '',
].join('\n');

const go = [
  'package main',
  '',
  'import "fmt"',
  '',
  'func compute(a int, b int) int {',
  '\ttotal := a*b + 3',
  '\treturn total',
  '}',
  '',
  'func main() {',
  '\tfirst := compute(6, 7)',
  '\tsecond := compute(2, 5)',
  '\tfmt.Println(first, second)',
  '}',
  '',
].join('\n');

const python = [
  'def compute(a, b):',
  '    total = a * b + 3',
  '    return total',
  '',
  '',
  'def main():',
  '    first = compute(6, 7)',
  '    second = compute(2, 5)',
  '    print(first, second)',
  '',
  '',
  'main()',
  '',
].join('\n');

const racket = [
  '#lang racket',
  '',
  '(define (compute a b)',
  '  (define total (+ (* a b) 3))',
  '  total)',
  '',
  '(define first (compute 6 7))',
  '(define second (compute 2 5))',
  '(displayln (list first second))',
  '',
].join('\n');

const javascript = [
  'function compute(a, b) {',
  '  const total = a * b + 3;',
  '  return total;',
  '}',
  '',
  'const first = compute(6, 7);',
  'const second = compute(2, 5);',
  'console.log(first, second);',
  '',
].join('\n');

const typescript = [
  'function compute(a: number, b: number): number {',
  '  const total = a * b + 3;',
  '  return total;',
  '}',
  '',
  'const first = compute(6, 7);',
  'const second = compute(2, 5);',
  'console.log(first, second);',
  '',
].join('\n');

const php = [
  '<?php',
  'function compute(int $a, int $b): int {',
  '    $total = $a * $b + 3;',
  '    return $total;',
  '}',
  '',
  '$first = compute(6, 7);',
  '$second = compute(2, 5);',
  'echo "$first $second\\n";',
  '',
].join('\n');

const ruby = [
  'def compute(a, b)',
  '  total = a * b + 3',
  '  result = total',
  '  result',
  'end',
  '',
  'first = compute(6, 7)',
  'second = compute(2, 5)',
  'puts "#{first} #{second}"',
  '',
].join('\n');

const dart = [
  'int compute(int a, int b) {',
  '  final total = a * b + 3;',
  '  return total;',
  '}',
  '',
  'void main() {',
  '  final first = compute(6, 7);',
  '  final second = compute(2, 5);',
  '  print("$first $second");',
  '}',
  '',
].join('\n');

const java = [
  'class Solution {',
  '    static int compute(int a, int b) {',
  '        int total = a * b + 3;',
  '        return total;',
  '    }',
  '',
  '    public static void main(String[] args) {',
  '        int first = compute(6, 7);',
  '        int second = compute(2, 5);',
  '        System.out.println(first + " " + second);',
  '    }',
  '}',
  '',
].join('\n');

const kotlin = [
  'fun compute(a: Int, b: Int): Int {',
  '    val total = a * b + 3',
  '    return total',
  '}',
  '',
  'fun main() {',
  '    val first = compute(6, 7)',
  '    val second = compute(2, 5)',
  '    println("$first $second")',
  '}',
  '',
].join('\n');

const scala = [
  'object Solution {',
  '  def compute(a: Int, b: Int): Int = {',
  '    val total = a * b + 3',
  '    total',
  '  }',
  '',
  '  def main(args: Array[String]): Unit = {',
  '    val first = compute(6, 7)',
  '    val second = compute(2, 5)',
  '    println(s"$first $second")',
  '  }',
  '}',
  '',
].join('\n');

const erlang = [
  '-module(solution).',
  '-export([main/0]).',
  '',
  'main() ->',
  '    First = compute(6, 7),',
  '    Second = compute(2, 5),',
  '    io:format("~p ~p~n", [First, Second]).',
  '',
  'compute(A, B) ->',
  '    Total = A * B + 3,',
  '    Total.',
  '',
].join('\n');

const elixir = [
  'defmodule Solution do',
  '  @doc "Multiplies a and b and adds three."',
  '  def compute(a, b) do',
  '    total = a * b + 3',
  '    result = total',
  '    result',
  '  end',
  'end',
  '',
  'first = Solution.compute(6, 7)',
  'second = Solution.compute(2, 5)',
  'IO.puts("#{first} #{second}")',
  '',
].join('\n');

const swift = [
  'func compute(_ a: Int, _ b: Int) -> Int {',
  '    let total = a * b + 3',
  '    return total',
  '}',
  '',
  'let first = compute(6, 7)',
  'let second = compute(2, 5)',
  'print(first, second)',
  '',
].join('\n');

const csharp = [
  'using System;',
  '',
  'public class Solution {',
  '    static int Compute(int a, int b) {',
  '        int total = a * b + 3;',
  '        return total;',
  '    }',
  '',
  '    public static void Main(string[] args) {',
  '        int first = Compute(6, 7);',
  '        int second = Compute(2, 5);',
  '        Console.WriteLine($"{first} {second}");',
  '    }',
  '}',
  '',
].join('\n');

const AB: ExpectedLocal[] = [
  { name: 'a', value: '6' },
  { name: 'b', value: '7' },
];

export const DEBUG_CASES: DebugCase[] = [
  {
    language: 'c',
    file: '/work/e2e-c.c',
    code: c,
    breakpointMarker: 'int total = a * b + 3;',
    nextMarker: 'return total;',
    locals: AB,
    afterStep: [{ name: 'total', value: '45' }],
    evaluate: { expression: 'a + b', expected: '13' },
    output: '45 13',
  },
  {
    language: 'cpp',
    file: '/work/e2e-cpp.cpp',
    code: cpp,
    breakpointMarker: 'int total = a * b + 3;',
    nextMarker: 'return total;',
    locals: AB,
    afterStep: [{ name: 'total', value: '45' }],
    evaluate: { expression: 'a + b', expected: '13' },
    output: '45 13',
  },
  {
    language: 'rust',
    file: '/work/e2e-rust.rs',
    code: rust,
    breakpointMarker: 'let total = a * b + 3;',
    // gdb's Rust line table attributes the whole `let` block to the function's
    // closing brace, so a step lands there instead of the next statement. The
    // test asserts the step moved forward instead of pinning that line.
    locals: AB,
    afterStep: AB,
    evaluate: { expression: 'a + b', expected: '13' },
    output: '45 13',
  },
  {
    language: 'go',
    file: '/work/e2e-go.go',
    code: go,
    breakpointMarker: 'total := a*b + 3',
    nextMarker: 'return total',
    locals: AB,
    afterStep: [{ name: 'total', value: '45' }],
    evaluate: { expression: 'a + b', expected: '13' },
    output: '45 13',
  },
  {
    language: 'python',
    file: '/work/e2e-python.py',
    code: python,
    breakpointMarker: 'total = a * b + 3',
    nextMarker: 'return total',
    locals: AB,
    afterStep: [{ name: 'total', value: '45' }],
    evaluate: { expression: 'a + b', expected: '13' },
    output: '45 13',
  },
  {
    language: 'python3',
    file: '/work/e2e-python3.py',
    code: python,
    breakpointMarker: 'total = a * b + 3',
    nextMarker: 'return total',
    locals: AB,
    afterStep: [{ name: 'total', value: '45' }],
    evaluate: { expression: 'a + b', expected: '13' },
    output: '45 13',
  },
  {
    language: 'racket',
    file: '/work/e2e-racket.rkt',
    code: racket,
    breakpointMarker: '(define total (+ (* a b) 3))',
    nextMarker: '  total)',
    locals: AB,
    afterStep: [{ name: 'total', value: '45' }],
    evaluate: { expression: '(+ a b)', expected: '13' },
    output: '45 13',
  },
  {
    language: 'javascript',
    file: '/work/e2e-javascript.js',
    code: javascript,
    breakpointMarker: 'const total = a * b + 3;',
    nextMarker: 'return total;',
    locals: AB,
    afterStep: [{ name: 'total', value: '45' }],
    evaluate: { expression: 'a + b', expected: '13' },
    output: '45 13',
  },
  {
    language: 'typescript',
    file: '/work/e2e-typescript.ts',
    code: typescript,
    breakpointMarker: 'const total = a * b + 3;',
    nextMarker: 'return total;',
    locals: AB,
    afterStep: [{ name: 'total', value: '45' }],
    evaluate: { expression: 'a + b', expected: '13' },
    output: '45 13',
  },
  {
    language: 'php',
    file: '/work/e2e-php.php',
    code: php,
    breakpointMarker: '$total = $a * $b + 3;',
    nextMarker: 'return $total;',
    locals: AB,
    afterStep: [{ name: 'total', value: '45' }],
    evaluate: { expression: '$a + $b', expected: '13' },
    output: '45 13',
  },
  {
    language: 'ruby',
    file: '/work/e2e-ruby.rb',
    code: ruby,
    breakpointMarker: 'total = a * b + 3',
    nextMarker: 'result = total',
    locals: AB,
    afterStep: [{ name: 'total', value: '45' }],
    evaluate: { expression: 'a + b', expected: '13' },
    // rdbg's DAP server captures the debuggee's stdout and attaches it to
    // session events; the last `puts` before the program exits is dropped
    // (`ignore_output_on_suspend?`), so Ruby's output is not asserted.
  },
  {
    language: 'dart',
    file: '/work/e2e-dart.dart',
    code: dart,
    breakpointMarker: 'final total = a * b + 3;',
    nextMarker: 'return total;',
    locals: AB,
    afterStep: [{ name: 'total', value: '45' }],
    evaluate: { expression: 'a + b', expected: '13' },
    output: '45 13',
  },
  {
    language: 'java',
    file: '/work/e2e-java.java',
    code: java,
    breakpointMarker: 'int total = a * b + 3;',
    nextMarker: 'return total;',
    locals: AB,
    afterStep: [{ name: 'total', value: '45' }],
    evaluate: { expression: 'a + b', expected: '13' },
    output: '45 13',
  },
  {
    language: 'kotlin',
    file: '/work/e2e-kotlin.kt',
    code: kotlin,
    breakpointMarker: 'val total = a * b + 3',
    nextMarker: 'return total',
    locals: AB,
    afterStep: [{ name: 'total', value: '45' }],
    evaluate: { expression: 'a + b', expected: '13' },
    output: '45 13',
  },
  {
    language: 'scala',
    file: '/work/e2e-scala.scala',
    code: scala,
    breakpointMarker: 'val total = a * b + 3',
    nextMarker: '    total',
    locals: AB,
    afterStep: [{ name: 'total', value: '45' }],
    evaluate: { expression: 'a + b', expected: '13' },
    output: '45 13',
  },
  {
    language: 'erlang',
    file: '/work/e2e-erlang.erl',
    code: erlang,
    breakpointMarker: 'Total = A * B + 3',
    nextMarker: 'Total.',
    locals: [
      { name: 'A', value: '6' },
      { name: 'B', value: '7' },
    ],
    afterStep: [{ name: 'Total', value: '45' }],
    evaluate: { expression: 'A + B', expected: '13' },
    output: '45 13',
  },
  {
    language: 'elixir',
    file: '/work/e2e-elixir.ex',
    code: elixir,
    breakpointMarker: 'total = a * b + 3',
    nextMarker: 'result = total',
    locals: AB,
    afterStep: [{ name: 'total', value: '45' }],
    evaluate: { expression: 'a + b', expected: '13' },
    output: '45 13',
  },
  {
    language: 'swift',
    file: '/work/e2e-swift.swift',
    code: swift,
    breakpointMarker: 'let total = a * b + 3',
    nextMarker: 'return total',
    locals: AB,
    afterStep: [{ name: 'total', value: '45' }],
    evaluate: { expression: 'a + b', expected: '13' },
    output: '45 13',
  },
  {
    language: 'csharp',
    file: '/work/e2e-csharp.cs',
    code: csharp,
    breakpointMarker: 'int total = a * b + 3;',
    nextMarker: 'return total;',
    locals: AB,
    afterStep: [{ name: 'total', value: '45' }],
    evaluate: { expression: 'a + b', expected: '13' },
    output: '45 13',
  },
];

export function debugCase(language: LanguageId): DebugCase {
  const found = DEBUG_CASES.find((entry) => entry.language === language);
  if (!found) throw new Error(`No debug case for ${language}`);
  return found;
}

/** Normalizes a variable name for matching (`$a`, `_a`, `A` -> `a`). */
function normalizeName(name: string): string {
  return name.replace(/^\$/, '').replace(/^_+/, '').toLowerCase();
}

/** The value of `name` in a variable list, or undefined. */
export function findVariable(
  variables: { name: string; value: string }[],
  name: string,
): { name: string; value: string } | undefined {
  const wanted = normalizeName(name);
  return variables.find((variable) => normalizeName(variable.name) === wanted);
}
