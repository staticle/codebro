/**
 * Dynamic driver literals: one source renderer per language.
 *
 * Harnesses receive parsed argument values and have to embed them in the
 * target language's source. This module owns that translation for every
 * language in the playground: scalars, nested arrays (matrices and deeper),
 * JSON objects / maps, mixed dynamic values and LeetCode's ListNode/TreeNode
 * shapes (languages without native node constructors receive the node's array
 * form). A value whose declared type is `any` or `object` is rendered by its
 * runtime shape; C, C++ and Rust, whose harnesses pass dynamic values as text,
 * receive the value's JSON text.
 */
import type { LanguageId } from '../../types';
import type { NodeType, ValueType } from './types';
import { elementType, isDynamicType } from './types';
import { nodeArray } from './values';

/* --------------------------------- Helpers --------------------------------- */

function numberValue(value: unknown): number {
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function stringValue(value: unknown): string {
  return value === null || value === undefined ? '' : String(value);
}

function items(value: unknown): unknown[] {
  return Array.isArray(value) ? value : [];
}

/** Array items for an array type; a string is a char sequence when the element is char. */
function sequenceItems(type: ValueType, value: unknown): unknown[] {
  if (Array.isArray(value)) return value;
  if (elementType(type) === 'char' && typeof value === 'string') return [...value];
  return [];
}

function json(value: unknown): string {
  const text = JSON.stringify(value);
  return text === undefined ? 'null' : text;
}

/** A string literal holding `value`'s JSON text (used by dynamic C-family values). */
function jsonTextLiteral(value: unknown): string {
  return json(json(value));
}

const CHAR_ESCAPES: Record<string, string> = {
  '\\': '\\\\',
  '\n': '\\n',
  '\r': '\\r',
  '\t': '\\t',
};

/** A one-character literal, escaping the quote and control characters. */
function quotedChar(text: string, quote: "'" | '"' = "'"): string {
  const char = stringValue(text).charAt(0) || ' ';
  if (char === quote) return `${quote}\\${char}${quote}`;
  return `${quote}${CHAR_ESCAPES[char] ?? char}${quote}`;
}

/* ------------------------------ Dynamic values ------------------------------ */

/**
 * The syntax one language needs to spell an arbitrary JSON value. Arrays and
 * objects recurse, so a value of any shape renders as long as the language
 * provides these six forms.
 */
interface DynamicSyntax {
  null: string;
  boolean(value: boolean): string;
  number(value: number): string;
  string(value: string): string;
  array(values: string[]): string;
  object(entries: [string, string][]): string;
}

/** A dynamic syntax whose scalars are plain, with per-language containers. */
function dynamicSyntax(
  nullText: string,
  array: DynamicSyntax['array'],
  object: DynamicSyntax['object'],
  overrides: Partial<Omit<DynamicSyntax, 'null' | 'array' | 'object'>> = {},
): DynamicSyntax {
  return {
    null: nullText,
    boolean: String,
    number: String,
    string: json,
    array,
    object,
    ...overrides,
  };
}

function listOf(values: string[]): string {
  return `[${values.join(', ')}]`;
}

/** `{key: value, ...}` with a configurable separator and delimiters. */
function objectOf(
  entries: [string, string][],
  separator = ': ',
  open = '{',
  close = '}',
): string {
  const body = entries.map(([key, value]) => `${json(key)}${separator}${value}`).join(', ');
  return `${open}${body}${close}`;
}

function renderDynamic(value: unknown, syntax: DynamicSyntax): string {
  if (value === null || value === undefined) return syntax.null;
  if (typeof value === 'boolean') return syntax.boolean(value);
  if (typeof value === 'number') return syntax.number(value);
  if (typeof value === 'string') return syntax.string(value);
  if (Array.isArray(value)) return syntax.array(value.map((item) => renderDynamic(item, syntax)));
  if (typeof value === 'object') {
    return syntax.object(
      Object.entries(value as Record<string, unknown>).map(([key, entry]) => [
        key,
        renderDynamic(entry, syntax),
      ]),
    );
  }
  return syntax.null;
}

/** The array form of a node type, and the array type it behaves like. */
function arrayForm(type: ValueType, value: unknown): { type: ValueType; value: unknown } {
  if (type === 'ListNode' || type === 'TreeNode') {
    return { type: 'int[]', value: nodeArray(type, value) };
  }
  if (type === 'ListNode[]' || type === 'TreeNode[]') {
    const node = type.slice(0, -2) as NodeType;
    return { type: 'int[][]', value: items(value).map((item) => nodeArray(node, item)) };
  }
  return { type, value };
}

/* --------------------------------- JavaScript -------------------------------- */

function jsLiteral(type: ValueType, value: unknown): string {
  if (type === 'char') return json(stringValue(value).charAt(0));
  return json(value);
}

/* ----------------------------------- Python ---------------------------------- */

const PYTHON_DYNAMIC = dynamicSyntax('None', listOf, objectOf, {
  boolean: (value) => (value ? 'True' : 'False'),
});

function pythonValue(value: unknown): string {
  return renderDynamic(value, PYTHON_DYNAMIC);
}

/* ------------------------------------ Ruby ----------------------------------- */

const RUBY_DYNAMIC = dynamicSyntax('nil', listOf, (entries) => objectOf(entries, ' => '));

function rubyValue(value: unknown): string {
  return renderDynamic(value, RUBY_DYNAMIC);
}

/* ------------------------------------- PHP ----------------------------------- */

function phpString(value: string): string {
  return `'${value.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
}

const PHP_DYNAMIC = dynamicSyntax(
  'null',
  listOf,
  (entries) => objectOf(entries, ' => ', '[', ']'),
  { string: phpString },
);

function phpValue(value: unknown): string {
  return renderDynamic(value, PHP_DYNAMIC);
}

/* ------------------------------------- Dart ---------------------------------- */

const DART_DYNAMIC = dynamicSyntax('null', listOf, objectOf);

function dartValue(type: ValueType, value: unknown): string {
  if (isDynamicType(type)) return renderDynamic(value, DART_DYNAMIC);
  if (value === null || value === undefined) return 'null';
  if (typeof value === 'boolean') return String(value);
  if (typeof value === 'number') {
    return type === 'double' && Number.isInteger(value) ? `${value}.0` : String(value);
  }
  if (typeof value === 'string') {
    return type === 'char' ? json(stringValue(value).charAt(0)) : json(value);
  }
  if (Array.isArray(value)) {
    const element = elementType(type);
    return `[${value.map((item) => dartValue(element, item)).join(', ')}]`;
  }
  return renderDynamic(value, DART_DYNAMIC);
}

/* ------------------------------------ Java ----------------------------------- */

const JAVA_SCALAR: Record<string, string> = {
  int: 'int',
  long: 'long',
  double: 'double',
  bool: 'boolean',
  string: 'String',
  char: 'char',
  any: 'Object',
  object: 'Object',
};

function javaString(value: string): string {
  return json(value);
}

const JAVA_DYNAMIC = dynamicSyntax(
  'null',
  (values) => `new Object[]{${values.join(', ')}}`,
  (entries) =>
    entries.length
      ? `new java.util.LinkedHashMap<String, Object>() {{ ${entries
          .map(([key, value]) => `put(${javaString(key)}, ${value});`)
          .join(' ')} }}`
      : 'new java.util.LinkedHashMap<String, Object>()',
  { string: javaString },
);

function javaType(type: ValueType): string {
  if (type.endsWith('[]')) return `${javaType(elementType(type))}[]`;
  return JAVA_SCALAR[type] ?? 'Object';
}

/** Shared numeric/boolean scalar cases for the Java-family renderers. */
function scalarCase(type: ValueType, value: unknown): string | undefined {
  if (type === 'int') return String(Math.trunc(numberValue(value)));
  if (type === 'long') return `${Math.trunc(numberValue(value))}L`;
  if (type === 'double') return `${numberValue(value)}d`;
  if (type === 'bool') return String(Boolean(value));
  return undefined;
}

function javaLiteral(type: ValueType, value: unknown): string {
  if (isDynamicType(type)) return renderDynamic(value, JAVA_DYNAMIC);
  const scalar = scalarCase(type, value);
  if (scalar !== undefined) return scalar;
  if (type === 'string') return javaString(stringValue(value));
  if (type === 'char') return quotedChar(stringValue(value));
  if (type.endsWith('[]')) {
    const element = elementType(type);
    return `new ${javaType(type)}{${sequenceItems(type, value)
      .map((item) => javaLiteral(element, item))
      .join(', ')}}`;
  }
  return renderDynamic(value, JAVA_DYNAMIC);
}

/* --------------------------- Shared typed sequences -------------------------- */

interface SequenceSyntax {
  array(element: ValueType, rendered: string[]): string;
  char(text: string): string;
  string(text: string): string;
  long(value: number): string;
  double(value: number): string;
  dynamic(value: unknown): string;
}

/** The scalar spellings Kotlin, Swift and Scala share. */
const BASE_SEQUENCE = {
  char: (text: string) => quotedChar(text),
  string: json,
  long: (value: number) => `${value}L`,
  double: (value: number) => `${value}.0`,
};

function sequenceSyntax(
  overrides: Pick<SequenceSyntax, 'array' | 'dynamic'> & Partial<SequenceSyntax>,
): SequenceSyntax {
  return { ...BASE_SEQUENCE, ...overrides };
}

/** Renders a scalar of `type`, or undefined when the value is not a scalar. */
function scalarLiteral(
  type: ValueType,
  value: unknown,
  syntax: SequenceSyntax,
): string | undefined {
  if (value === null || value === undefined) return 'null';
  if (typeof value === 'boolean') return String(value);
  if (typeof value === 'number') {
    if (type === 'long') return syntax.long(Math.trunc(value));
    if (type === 'double' && Number.isInteger(value)) return syntax.double(value);
    return String(value);
  }
  if (typeof value === 'string') return type === 'char' ? syntax.char(value) : syntax.string(value);
  return undefined;
}

/**
 * The common shape of a typed literal renderer: arrays recurse on the element
 * type, scalars render per syntax, and dynamic shapes go through the
 * language's dynamic syntax. Languages differ only in their syntax.
 */
function renderSequence(type: ValueType, value: unknown, syntax: SequenceSyntax): string {
  if (isDynamicType(type)) return syntax.dynamic(value);
  if (type.endsWith('[]')) {
    const element = elementType(type);
    return syntax.array(
      element,
      sequenceItems(type, value).map((item) => renderSequence(element, item, syntax)),
    );
  }
  return scalarLiteral(type, value, syntax) ?? syntax.dynamic(value);
}

/* ------------------------------------ Kotlin --------------------------------- */

const KOTLIN_DYNAMIC = dynamicSyntax(
  'null',
  (values) => `listOf(${values.join(', ')})`,
  (entries) => `mapOf(${entries.map(([key, value]) => `${json(key)} to ${value}`).join(', ')})`,
);

const KOTLIN_SYNTAX = sequenceSyntax({
  array: (_element, rendered) => `listOf(${rendered.join(', ')})`,
  dynamic: (value) => renderDynamic(value, KOTLIN_DYNAMIC),
});

function kotlinLiteral(type: ValueType, value: unknown): string {
  return renderSequence(type, value, KOTLIN_SYNTAX);
}

/* ------------------------------------ Swift ---------------------------------- */

const SWIFT_DYNAMIC = dynamicSyntax(
  'nil',
  (values) => `([${values.join(', ')}] as [Any])`,
  (entries) =>
    entries.length
      ? `([${entries.map(([key, value]) => `${json(key)}: ${value}`).join(', ')}] as [String: Any])`
      : '([:] as [String: Any])',
);

const SWIFT_SYNTAX = sequenceSyntax({
  array: (element, rendered) =>
    isDynamicType(element) ? `([${rendered.join(', ')}] as [Any])` : `[${rendered.join(', ')}]`,
  char: (text) => `Character(${json(text.charAt(0))})`,
  long: String,
  dynamic: (value) => renderDynamic(value, SWIFT_DYNAMIC),
});

function swiftLiteral(type: ValueType, value: unknown): string {
  return renderSequence(type, value, SWIFT_SYNTAX);
}

/* ------------------------------------ Scala ---------------------------------- */

const SCALA_DYNAMIC = dynamicSyntax(
  'null',
  (values) => `Array[Any](${values.join(', ')})`,
  (entries) => `Map[String, Any](${entries.map(([key, value]) => `${json(key)} -> ${value}`).join(', ')})`,
);

const SCALA_SYNTAX = sequenceSyntax({
  array: (element, rendered) =>
    isDynamicType(element) ? `Array[Any](${rendered.join(', ')})` : `Array(${rendered.join(', ')})`,
  dynamic: (value) => renderDynamic(value, SCALA_DYNAMIC),
});

function scalaLiteral(type: ValueType, value: unknown): string {
  return renderSequence(type, value, SCALA_SYNTAX);
}

/* ------------------------------------- Rust ---------------------------------- */

const RUST_ESCAPES: Record<string, string> = {
  '\\': '\\\\',
  '"': '\\"',
  '\n': '\\n',
  '\r': '\\r',
  '\t': '\\t',
};

function rustString(value: string): string {
  const escaped = value.replace(/[\\"\n\r\t]/g, (char) => RUST_ESCAPES[char] ?? char);
  const control = escaped.replace(
    /[\u0000-\u001f]/g,
    (char) => `\\u{${char.codePointAt(0)?.toString(16)}}`,
  );
  return `"${control}"`;
}

/**
 * Rust dynamic values are JSON text: the harness converts `&str` with
 * `__codebro_str()` to whatever the signature declares (`String`, `&str`, ...).
 */
function rustDynamic(value: unknown): string {
  return `${rustString(json(value))}.__codebro_str()`;
}

function rustLiteral(type: ValueType, value: unknown): string {
  if (isDynamicType(type)) return rustDynamic(value);
  if (value === null || value === undefined) return 'None';
  if (typeof value === 'boolean') return String(value);
  if (typeof value === 'number') {
    return Number.isInteger(value) && Number.isSafeInteger(value)
      ? `(${value}i64).__codebro_num()`
      : `(${value}f64).__codebro_num()`;
  }
  if (typeof value === 'string') return `${rustString(value)}.__codebro_str()`;
  if (Array.isArray(value)) {
    const element = elementType(type);
    return `vec![${value.map((item) => rustLiteral(element, item)).join(', ')}]`;
  }
  return 'None';
}

/* -------------------------------------- Go ----------------------------------- */

const GO_DYNAMIC = dynamicSyntax(
  'nil',
  (values) => `[]interface{}{${values.join(', ')}}`,
  (entries) =>
    `map[string]interface{}{${entries
      .map(([key, value]) => `${json(key)}: ${value}`)
      .join(', ')}}`,
  { number: (value) => `float64(${value})` },
);

function goLiteral(type: ValueType, value: unknown): string {
  if (isDynamicType(type)) return renderDynamic(value, GO_DYNAMIC);
  if (value === null || value === undefined) return 'nil';
  if (typeof value === 'boolean') return String(value);
  if (typeof value === 'number') return `float64(${value})`;
  if (typeof value === 'string') return json(value);
  if (Array.isArray(value)) {
    const element = elementType(type);
    return `[]interface{}{${value.map((item) => goLiteral(element, item)).join(', ')}}`;
  }
  return renderDynamic(value, GO_DYNAMIC);
}

/* ------------------------------------ Elixir --------------------------------- */

const ELIXIR_DYNAMIC = dynamicSyntax('nil', listOf, (entries) => objectOf(entries, ' => ', '%{', '}'));

function elixirLiteral(type: ValueType, value: unknown): string {
  if (isDynamicType(type)) return renderDynamic(value, ELIXIR_DYNAMIC);
  if (value === null || value === undefined) return 'nil';
  if (typeof value === 'boolean') return String(value);
  if (typeof value === 'number') return String(value);
  if (typeof value === 'string') return type === 'char' ? `?${value.charAt(0)}` : json(value);
  if (Array.isArray(value)) {
    const element = elementType(type);
    return `[${value.map((item) => elixirLiteral(element, item)).join(', ')}]`;
  }
  return renderDynamic(value, ELIXIR_DYNAMIC);
}

/* ------------------------------------ Erlang --------------------------------- */

const ERLANG_DYNAMIC = dynamicSyntax(
  'undefined',
  listOf,
  (entries) => objectOf(entries, ' => ', '#{', '}'),
);

function erlangLiteral(type: ValueType, value: unknown): string {
  if (isDynamicType(type)) return renderDynamic(value, ERLANG_DYNAMIC);
  if (value === null || value === undefined) return 'undefined';
  if (typeof value === 'boolean') return String(value);
  if (typeof value === 'number') return String(value);
  if (typeof value === 'string') return type === 'char' ? `$${value.charAt(0)}` : json(value);
  if (Array.isArray(value)) {
    const element = elementType(type);
    return `[${value.map((item) => erlangLiteral(element, item)).join(', ')}]`;
  }
  return renderDynamic(value, ERLANG_DYNAMIC);
}

/* ------------------------------------ Racket --------------------------------- */

function racketChar(text: string): string {
  const char = stringValue(text).charAt(0);
  if (char === ' ') return '#\\space';
  if (char === '\n') return '#\\newline';
  if (char === '\t') return '#\\tab';
  return `#\\${char}`;
}

const RACKET_DYNAMIC = dynamicSyntax(
  "'()",
  (values) => `(list ${values.join(' ')})`,
  (entries) => `(hash ${entries.map(([key, value]) => `${json(key)} ${value}`).join(' ')})`,
  { boolean: (value) => (value ? '#t' : '#f') },
);

function racketLiteral(type: ValueType, value: unknown): string {
  if (isDynamicType(type)) return renderDynamic(value, RACKET_DYNAMIC);
  if (value === null || value === undefined) return "'()";
  if (typeof value === 'boolean') return value ? '#t' : '#f';
  if (typeof value === 'number') return String(value);
  if (typeof value === 'string') return type === 'char' ? racketChar(value) : json(value);
  if (Array.isArray(value)) {
    const element = elementType(type);
    return `(list ${value.map((item) => racketLiteral(element, item)).join(' ')})`;
  }
  return renderDynamic(value, RACKET_DYNAMIC);
}

/* ------------------------------------- C# ------------------------------------ */

const CSHARP_DYNAMIC = dynamicSyntax(
  'null',
  (values) => `new object[]{${values.join(', ')}}`,
  (entries) =>
    `new System.Collections.Generic.Dictionary<string, object>{${entries
      .map(([key, value]) => `{${json(key)}, ${value}}`)
      .join(', ')}}`,
);

function csharpType(type: ValueType): string {
  if (type.endsWith('[]')) return `${csharpType(elementType(type))}[]`;
  if (isDynamicType(type)) return 'object';
  switch (type) {
    case 'int':
      return 'int';
    case 'long':
      return 'long';
    case 'double':
      return 'double';
    case 'bool':
      return 'bool';
    case 'char':
      return 'char';
    default:
      return 'string';
  }
}

function csharpLiteral(type: ValueType, value: unknown): string {
  if (isDynamicType(type)) return renderDynamic(value, CSHARP_DYNAMIC);
  const scalar = scalarCase(type, value);
  if (scalar !== undefined) return scalar;
  if (type === 'string') return json(stringValue(value));
  if (type === 'char') return quotedChar(stringValue(value));
  if (type.endsWith('[]')) {
    const element = elementType(type);
    return `new ${csharpType(type)}{${sequenceItems(type, value)
      .map((item) => csharpLiteral(element, item))
      .join(', ')}}`;
  }
  return renderDynamic(value, CSHARP_DYNAMIC);
}

/* --------------------------------------- C ----------------------------------- */

const C_SCALAR: Record<string, string> = {
  int: 'int',
  long: 'long',
  double: 'double',
  bool: 'bool',
  string: 'char*',
  char: 'char',
  any: 'char*',
  object: 'char*',
};

function cString(value: string): string {
  return json(value);
}

function cScalar(type: ValueType): string {
  if (type.endsWith('[]')) return `${cScalar(elementType(type))}*`;
  return C_SCALAR[type] ?? 'int';
}

/** Shared C-family scalar cases; `stringCase` differs for C and C++. */
function cFamilyScalar(
  type: ValueType,
  value: unknown,
  stringCase: (text: string) => string,
): string | undefined {
  if (type === 'int') return String(Math.trunc(numberValue(value)));
  if (type === 'long') return `${Math.trunc(numberValue(value))}LL`;
  if (type === 'double') return String(numberValue(value));
  if (type === 'bool') return value ? 'true' : 'false';
  if (type === 'string') return stringCase(stringValue(value));
  if (type === 'char') return quotedChar(stringValue(value));
  return undefined;
}

function cLiteral(type: ValueType, value: unknown): string {
  // Dynamic C values travel as their JSON text, one string per value.
  if (isDynamicType(type)) return cString(json(value));
  const scalar = cFamilyScalar(type, value, cString);
  if (scalar !== undefined) return scalar;
  if (type.endsWith('[]')) {
    const element = elementType(type);
    const values = sequenceItems(type, value);
    const body = values.length ? values.map((item) => cLiteral(element, item)).join(', ') : '0';
    return `(${cScalar(element)}[]){${body}}`;
  }
  return cString(json(value));
}

/* ------------------------------------- C++ ----------------------------------- */

const CPP_SCALAR: Record<string, string> = {
  int: 'int',
  long: 'long long',
  double: 'double',
  bool: 'bool',
  string: 'std::string',
  char: 'char',
  any: 'std::string',
  object: 'std::string',
};

function cppType(type: ValueType): string {
  if (type.endsWith('[]')) return `std::vector<${cppType(elementType(type))}>`;
  return CPP_SCALAR[type] ?? 'int';
}

function cppLiteral(type: ValueType, value: unknown): string {
  // Dynamic C++ values travel as their JSON text, one string per value.
  if (isDynamicType(type)) return jsonTextLiteral(value);
  const scalar = cFamilyScalar(type, value, json);
  if (scalar !== undefined) return scalar;
  if (type.endsWith('[]')) {
    const element = elementType(type);
    return `${cppType(type)}{${sequenceItems(type, value)
      .map((item) => cppLiteral(element, item))
      .join(', ')}}`;
  }
  return jsonTextLiteral(value);
}

/* ---------------------------------- Registry --------------------------------- */

type Renderer = (type: ValueType, value: unknown) => string;

const RENDERERS: Record<LanguageId, Renderer> = {
  c: cLiteral,
  cpp: cppLiteral,
  java: javaLiteral,
  kotlin: kotlinLiteral,
  python3: (_type, value) => pythonValue(value),
  python: (_type, value) => pythonValue(value),
  javascript: jsLiteral,
  typescript: jsLiteral,
  csharp: csharpLiteral,
  go: goLiteral,
  rust: rustLiteral,
  ruby: (_type, value) => rubyValue(value),
  php: (_type, value) => phpValue(value),
  dart: dartValue,
  scala: scalaLiteral,
  elixir: elixirLiteral,
  erlang: erlangLiteral,
  racket: racketLiteral,
  swift: swiftLiteral,
};

/**
 * Renders one argument value as source code in `language`.
 *
 * Node types are passed through as node objects for JavaScript/TypeScript
 * (LeetCode's JS driver does the same); other languages get the node's array
 * form because their drivers do not define the node classes.
 */
export function renderLiteral(language: LanguageId, type: ValueType, value: unknown): string {
  if (language === 'javascript' || language === 'typescript') return jsLiteral(type, value);
  const form = arrayForm(type, value);
  return RENDERERS[language](form.type, form.value);
}
