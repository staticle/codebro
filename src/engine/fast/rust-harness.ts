import { entryName, splitTopLevel } from '../driver';
import type { HarnessCase } from './protocol';

/** Marks the start of one case's output on both stdout and stderr. */
export const RUST_CASE_MARKER = '__CODEBRO_CASE__';
/** Prefixes the JSON record printed when one case finishes. */
export const RUST_RESULT_MARKER = '__CODEBRO_RESULT__';

/** A per-case record printed by the Rust harness. */
export interface RustCaseRecord {
  caseId: string;
  ok: boolean;
  actual?: string;
  error?: string;
  durationMs?: number;
}

interface RustHarnessInput {
  code: string;
  functionName: string;
  cases: HarnessCase[];
}

const IDENTIFIER = /^[A-Za-z_][A-Za-z0-9_]*$/;

const STRING_ESCAPES: Record<string, string> = {
  '\\': '\\\\',
  '"': '\\"',
  '\n': '\\n',
  '\r': '\\r',
  '\t': '\\t',
};

/** JSON/JS text as a Rust string literal (Rust uses \u{...}, not \uXXXX). */
function rustString(value: string): string {
  const escaped = value.replace(/[\\"\n\r\t]/g, (char) => STRING_ESCAPES[char] ?? char);
  return `"${escaped.replace(/[\u0000-\u001f]/g, (char) => `\\u{${char.codePointAt(0)?.toString(16)}}`)}"`;
}

function rustNumber(value: number): string {
  return Number.isInteger(value) && Number.isSafeInteger(value)
    ? `(${value}i64).__codebro_num()`
    : `(${value}f64).__codebro_num()`;
}

/** One Rust expression for a parsed JSON argument value. */
function rustValue(value: unknown): string {
  if (value === null) return 'None';
  if (typeof value === 'string') return `${rustString(value)}.__codebro_str()`;
  if (typeof value === 'number') return rustNumber(value);
  if (typeof value === 'boolean') return String(value);
  if (Array.isArray(value)) return `vec![${value.map(rustValue).join(', ')}]`;
  // Dynamic (any/object) values travel as their JSON text, like C and C++.
  return `${rustString(JSON.stringify(value))}.__codebro_str()`;
}

/** Declared types of the user's parameters, in order. */
function signatureTypes(code: string, functionName: string): string[] {
  const escaped = functionName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = new RegExp(`fn\\s+${escaped}\\s*\\(([^)]*)\\)`).exec(code);
  if (!match || !match[1].trim()) return [];
  return splitTopLevel(match[1], ',').map((parameter) => {
    const parts = splitTopLevel(parameter, ':');
    return parts.slice(1).join(':').trim();
  });
}

/** LeetCode's linked-list literal: Some(Box::new(ListNode { val, next })). */
function listNodeLiteral(value: unknown): string {
  if (value === null || value === undefined) return 'None';
  if (Array.isArray(value)) {
    let next = 'None';
    for (let index = value.length - 1; index >= 0; index--) {
      next = `Some(Box::new(ListNode { val: ${Number(value[index])}, next: ${next} }))`;
    }
    return next;
  }
  const node = value as Record<string, unknown>;
  return `Some(Box::new(ListNode { val: ${Number(node.val)}, next: ${listNodeLiteral(node.next)} }))`;
}

/** LeetCode's tree literal: Some(Rc::new(RefCell::new(TreeNode { val, left, right }))). */
function treeNodeLiteral(value: unknown): string {
  if (value === null || value === undefined) return 'None';
  if (Array.isArray(value)) return treeNodeFromArray(value);
  const node = value as Record<string, unknown>;
  return (
    `Some(Rc::new(RefCell::new(TreeNode { val: ${Number(node.val)}, ` +
    `left: ${treeNodeLiteral(node.left)}, right: ${treeNodeLiteral(node.right)} })))`
  );
}

/** Builds the level-order array form into nested node literals. */
function treeNodeFromArray(values: unknown[]): string {
  const build = (index: number): string => {
    if (index >= values.length || values[index] === null || values[index] === undefined) return 'None';
    return (
      `Some(Rc::new(RefCell::new(TreeNode { val: ${Number(values[index])}, ` +
      `left: ${build(index * 2 + 1)}, right: ${build(index * 2 + 2)} })))`
    );
  };
  return build(0);
}

/** A literal for the declared type: dynamic values become JSON, nodes their classes. */
function typedRustLiteral(type: string, value: unknown): string {
  const compact = type.replace(/\s+/g, '');
  if (compact.startsWith('&mut')) return `&mut ${typedRustLiteral(compact.slice(4), value)}`;
  if (compact.startsWith('&')) return `&${typedRustLiteral(compact.slice(1), value)}`;
  if (compact === 'Option<Box<ListNode>>') return listNodeLiteral(value);
  if (compact === 'Option<Rc<RefCell<TreeNode>>>') return treeNodeLiteral(value);
  if (compact === 'String' || compact === '&str') {
    // A string value stays a string; any other dynamic value travels as JSON text.
    return typeof value === 'string'
      ? `${rustString(value)}.__codebro_str()`
      : `${rustString(JSON.stringify(value))}.__codebro_str()`;
  }
  if (compact.startsWith('Vec<') && compact.endsWith('>')) {
    const element = compact.slice(4, -1);
    const items = Array.isArray(value) ? value : [];
    return `vec![${items.map((item) => typedRustLiteral(element, item)).join(', ')}]`;
  }
  return rustValue(value);
}

/** LeetCode-style Rust solutions expect `Solution` to exist; add it when absent. */
function solutionPrelude(code: string): string {
  return /\b(struct|enum|type)\s+Solution\b/.test(code) ? '' : '#[allow(dead_code)]\nstruct Solution;\n';
}

/**
 * Helpers appended after the user's code. Rust is statically typed, so the
 * argument expressions go through tiny conversion traits whose target type is
 * inferred from the user's function signature (integer width, `String` vs
 * `&str`, and so on).
 */
const HELPERS = String.raw`
trait __CodebroStr<T> {
    fn __codebro_str(self) -> T;
}
impl __CodebroStr<String> for &str {
    fn __codebro_str(self) -> String {
        self.to_string()
    }
}
impl<'a> __CodebroStr<&'a str> for &'a str {
    fn __codebro_str(self) -> &'a str {
        self
    }
}
impl __CodebroStr<char> for &str {
    fn __codebro_str(self) -> char {
        self.chars().next().unwrap()
    }
}

trait __CodebroNum<T> {
    fn __codebro_num(self) -> T;
}
macro_rules! __codebro_num_from_i64 {
    ($($target:ty),* $(,)?) => {
        $(
            impl __CodebroNum<$target> for i64 {
                fn __codebro_num(self) -> $target {
                    self as $target
                }
            }
        )*
    };
}
__codebro_num_from_i64!(i8, i16, i32, i64, isize, u8, u16, u32, u64, usize, f32, f64);
impl __CodebroNum<f32> for f64 {
    fn __codebro_num(self) -> f32 {
        self as f32
    }
}
impl __CodebroNum<f64> for f64 {
    fn __codebro_num(self) -> f64 {
        self
    }
}

fn __codebro_json(text: &str) -> String {
    let mut out = String::from("\"");
    for ch in text.chars() {
        match ch {
            '"' => out.push_str("\\\""),
            '\\' => out.push_str("\\\\"),
            '\n' => out.push_str("\\n"),
            '\r' => out.push_str("\\r"),
            '\t' => out.push_str("\\t"),
            c if (c as u32) < 0x20 => out.push_str(&format!("\\u{:04x}", c as u32)),
            c => out.push(c),
        }
    }
    out.push('"');
    out
}

fn __codebro_case<T, F>(case_id: &str, f: F)
where
    T: __CodebroJson,
    F: FnOnce() -> T,
{
    println!("__CODEBRO_CASE__{}", case_id);
    eprintln!("__CODEBRO_CASE__{}", case_id);
    let started = std::time::Instant::now();
    let value = f();
    let duration = started.elapsed().as_millis();
    println!(
        "__CODEBRO_RESULT__{{\"caseId\":{},\"ok\":true,\"actual\":{},\"durationMs\":{}}}",
        __codebro_json(case_id),
        __codebro_json(&value.__codebro_json()),
        duration
    );
}

trait __CodebroJson {
    fn __codebro_json(&self) -> String;
}

macro_rules! __codebro_json_numbers {
    ($($type:ty),* $(,)?) => {
        $(
            impl __CodebroJson for $type {
                fn __codebro_json(&self) -> String {
                    self.to_string()
                }
            }
        )*
    };
}
__codebro_json_numbers!(i8, i16, i32, i64, i128, isize, u8, u16, u32, u64, u128, usize, f32, f64);

impl __CodebroJson for bool {
    fn __codebro_json(&self) -> String {
        self.to_string()
    }
}
impl __CodebroJson for String {
    fn __codebro_json(&self) -> String {
        __codebro_json(self)
    }
}
impl __CodebroJson for &str {
    fn __codebro_json(&self) -> String {
        __codebro_json(self)
    }
}
impl __CodebroJson for char {
    fn __codebro_json(&self) -> String {
        __codebro_json(&self.to_string())
    }
}
impl __CodebroJson for () {
    fn __codebro_json(&self) -> String {
        String::from("null")
    }
}
impl<T: __CodebroJson> __CodebroJson for Vec<T> {
    fn __codebro_json(&self) -> String {
        let items: Vec<String> = self.iter().map(|item| item.__codebro_json()).collect();
        format!("[{}]", items.join(","))
    }
}
impl<T: __CodebroJson> __CodebroJson for Option<T> {
    fn __codebro_json(&self) -> String {
        match self {
            Some(value) => value.__codebro_json(),
            None => String::from("null"),
        }
    }
}
impl<T: __CodebroJson + ?Sized> __CodebroJson for Box<T> {
    fn __codebro_json(&self) -> String {
        (**self).__codebro_json()
    }
}
impl<T: __CodebroJson + ?Sized> __CodebroJson for std::rc::Rc<T> {
    fn __codebro_json(&self) -> String {
        (**self).__codebro_json()
    }
}
impl<T: __CodebroJson + ?Sized> __CodebroJson for std::cell::RefCell<T> {
    fn __codebro_json(&self) -> String {
        self.borrow().__codebro_json()
    }
}
`;

/** LeetCode's Rust node types, plus their JSON serialization. */
const RUST_LIST_NODE = String.raw`
#[allow(dead_code)]
#[derive(PartialEq, Eq, Clone, Debug)]
pub struct ListNode {
    pub val: i32,
    pub next: Option<Box<ListNode>>,
}

impl ListNode {
    pub fn new(val: i32) -> Self {
        ListNode { val, next: None }
    }
}

impl __CodebroJson for ListNode {
    fn __codebro_json(&self) -> String {
        let mut items: Vec<String> = Vec::new();
        let mut seen: Vec<*const ListNode> = Vec::new();
        let mut node: Option<&ListNode> = Some(self);
        while let Some(current) = node {
            let pointer = current as *const ListNode;
            if seen.contains(&pointer) {
                break;
            }
            seen.push(pointer);
            items.push(current.val.to_string());
            node = current.next.as_deref();
        }
        format!("[{}]", items.join(","))
    }
}
`;

const RUST_TREE_NODE = String.raw`
#[allow(dead_code)]
#[derive(PartialEq, Eq, Clone, Debug)]
pub struct TreeNode {
    pub val: i32,
    pub left: Option<Rc<RefCell<TreeNode>>>,
    pub right: Option<Rc<RefCell<TreeNode>>>,
}

impl TreeNode {
    pub fn new(val: i32) -> Self {
        TreeNode { val, left: None, right: None }
    }
}

impl __CodebroJson for TreeNode {
    fn __codebro_json(&self) -> String {
        let mut items: Vec<String> = vec![self.val.to_string()];
        let mut queue: Vec<Option<Rc<RefCell<TreeNode>>>> = vec![self.left.clone(), self.right.clone()];
        let mut head = 0;
        while head < queue.len() {
            let node = queue[head].clone();
            head += 1;
            match node {
                Some(current) => {
                    let borrowed = current.borrow();
                    items.push(borrowed.val.to_string());
                    queue.push(borrowed.left.clone());
                    queue.push(borrowed.right.clone());
                }
                None => items.push(String::from("null")),
            }
        }
        while items.last().map(|item| item == "null").unwrap_or(false) {
            items.pop();
        }
        format!("[{}]", items.join(","))
    }
}
`;

/** Node types the user's code does not already declare. */
function nodeSource(code: string): string {
  const listNode = /\bstruct\s+ListNode\b/.test(code) ? '' : RUST_LIST_NODE;
  const treeNode = /\bstruct\s+TreeNode\b/.test(code) ? '' : RUST_TREE_NODE;
  return `${listNode}${treeNode}`;
}

function caseInvocation(functionName: string, testCase: HarnessCase, types: string[]): string {
  const args = testCase.args.map((arg, index) => typedRustLiteral(types[index] ?? '', arg)).join(', ');
  return `    __codebro_case(${rustString(testCase.caseId)}, || Solution::${functionName}(${args}));`;
}

/**
 * Builds the complete Rust program: the user's solution, a `Solution` prelude
 * when needed, and a `main` that calls the problem function once per case.
 * Each case prints marker lines and a JSON record, so per-case stdout and
 * stderr can be split apart from the single Miri process.
 */
export function buildRustHarness({ code, functionName, cases }: RustHarnessInput): string {
  const entry = entryName('rust', functionName);
  if (!IDENTIFIER.test(entry)) throw new Error(`Invalid Rust function name: ${entry}`);
  const types = signatureTypes(code, entry);
  return [
    code,
    '',
    // The tree helpers need interior mutability; imports stay above the driver.
    /\bstruct\s+TreeNode\b/.test(code) ? '' : 'use std::cell::RefCell;\nuse std::rc::Rc;',
    solutionPrelude(code),
    nodeSource(code),
    HELPERS,
    'fn main() {',
    ...cases.map((testCase) => caseInvocation(entry, testCase, types)),
    '}',
    '',
  ].join('\n');
}
