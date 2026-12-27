/**
 * Language-native spelling of the driver type schema, used by the starter
 * templates so the signature a user sees matches the values their driver will
 * pass (for example `int[]`/`String` in Java instead of `number[]`).
 */
import type { LanguageId } from '../../types';
import type { DriverSpec, ParamSpec, ValueType } from './types';
import { elementType, isDynamicType } from './types';

/** Scalar type names per language. */
const SCALARS: Partial<Record<LanguageId, Partial<Record<ValueType, string>>>> = {
  typescript: { int: 'number', long: 'number', double: 'number', bool: 'boolean', string: 'string', char: 'string' },
  javascript: { int: 'number', long: 'number', double: 'number', bool: 'boolean', string: 'string', char: 'string' },
  java: { int: 'int', long: 'long', double: 'double', bool: 'boolean', string: 'String', char: 'char' },
  kotlin: { int: 'Int', long: 'Long', double: 'Double', bool: 'Boolean', string: 'String', char: 'Char' },
  csharp: { int: 'int', long: 'long', double: 'double', bool: 'bool', string: 'string', char: 'char' },
  cpp: { int: 'int', long: 'long long', double: 'double', bool: 'bool', string: 'string', char: 'char' },
  c: { int: 'int', long: 'long long', double: 'double', bool: 'bool', string: 'char*', char: 'char' },
  go: { int: 'int', long: 'int64', double: 'float64', bool: 'bool', string: 'string', char: 'byte' },
  rust: { int: 'i32', long: 'i64', double: 'f64', bool: 'bool', string: 'String', char: 'char' },
  swift: { int: 'Int', long: 'Int64', double: 'Double', bool: 'Bool', string: 'String', char: 'Character' },
  scala: { int: 'Int', long: 'Long', double: 'Double', bool: 'Boolean', string: 'String', char: 'Char' },
  dart: { int: 'int', long: 'int', double: 'double', bool: 'bool', string: 'String', char: 'String' },
  python3: { int: 'int', long: 'int', double: 'float', bool: 'bool', string: 'str', char: 'str' },
  python: { int: 'int', long: 'int', double: 'float', bool: 'bool', string: 'str', char: 'str' },
  ruby: { int: 'Integer', long: 'Integer', double: 'Float', bool: 'Boolean', string: 'String', char: 'String' },
  php: { int: 'int', long: 'int', double: 'float', bool: 'bool', string: 'string', char: 'string' },
  elixir: { int: 'integer()', long: 'integer()', double: 'float()', bool: 'boolean()', string: 'String.t()', char: 'String.t()' },
  erlang: { int: 'integer()', long: 'integer()', double: 'float()', bool: 'boolean()', string: 'string()', char: 'string()' },
  racket: { int: 'integer?', long: 'integer?', double: 'real?', bool: 'boolean?', string: 'string?', char: 'string?' },
};

/**
 * Native spelling of the dynamic types. `any` accepts any JSON value and
 * `object` a JSON object / map; languages without a dynamic type use their map
 * or JSON-text representation.
 */
const DYNAMIC: Partial<Record<LanguageId, { any: string; object: string }>> = {
  typescript: { any: 'unknown', object: 'Record<string, unknown>' },
  javascript: { any: 'any', object: 'Object' },
  java: { any: 'Object', object: 'java.util.Map<String, Object>' },
  kotlin: { any: 'Any?', object: 'Map<String, Any?>' },
  csharp: { any: 'object', object: 'System.Collections.Generic.Dictionary<string, object>' },
  cpp: { any: 'std::string', object: 'std::string' },
  c: { any: 'char*', object: 'char*' },
  go: { any: 'any', object: 'map[string]any' },
  rust: { any: 'String', object: 'String' },
  swift: { any: 'Any', object: '[String: Any]' },
  scala: { any: 'Any', object: 'Map[String, Any]' },
  dart: { any: 'dynamic', object: 'Map<String, dynamic>' },
  python3: { any: 'Any', object: 'dict' },
  python: { any: 'Any', object: 'dict' },
  ruby: { any: 'Object', object: 'Hash' },
  php: { any: 'mixed', object: 'array' },
  elixir: { any: 'term()', object: 'map()' },
  erlang: { any: 'term()', object: 'map()' },
  racket: { any: 'any/c', object: 'hash?' },
};

/** Node type names per language. */
const NODES: Partial<Record<LanguageId, Partial<Record<'ListNode' | 'TreeNode', string>>>> = {
  typescript: { ListNode: 'ListNode', TreeNode: 'TreeNode' },
  javascript: { ListNode: 'ListNode', TreeNode: 'TreeNode' },
  java: { ListNode: 'ListNode', TreeNode: 'TreeNode' },
  kotlin: { ListNode: 'ListNode?', TreeNode: 'TreeNode?' },
  csharp: { ListNode: 'ListNode', TreeNode: 'TreeNode' },
  cpp: { ListNode: 'ListNode*', TreeNode: 'TreeNode*' },
  c: { ListNode: 'struct ListNode*', TreeNode: 'struct TreeNode*' },
  go: { ListNode: '*ListNode', TreeNode: '*TreeNode' },
  rust: { ListNode: 'Option<Box<ListNode>>', TreeNode: 'Option<Rc<RefCell<TreeNode>>>' },
  swift: { ListNode: 'ListNode?', TreeNode: 'TreeNode?' },
  scala: { ListNode: 'ListNode', TreeNode: 'TreeNode' },
  dart: { ListNode: 'ListNode?', TreeNode: 'TreeNode?' },
  python3: { ListNode: 'ListNode', TreeNode: 'TreeNode' },
  python: { ListNode: 'ListNode', TreeNode: 'TreeNode' },
  // These three receive real node structures: Elixir and Erlang get maps with
  // atom keys (the harness converts them), Racket gets prelude structs. The
  // node types are declared by the starter template itself.
  elixir: { ListNode: 'list_node()', TreeNode: 'tree_node()' },
  erlang: { ListNode: 'list_node()', TreeNode: 'tree_node()' },
  racket: { ListNode: '(or ListNode? #f)', TreeNode: '(or TreeNode? #f)' },
};

/** Wraps an element type in each language's array/collection syntax. */
const ARRAY_WRAPPERS: Record<LanguageId, (element: string) => string> = {
  java: (element) => `${element}[]`,
  csharp: (element) => `${element}[]`,
  dart: (element) => `List<${element}>`,
  c: (element) => `${element}*`,
  cpp: (element) => `vector<${element}>`,
  go: (element) => `[]${element}`,
  rust: (element) => `Vec<${element}>`,
  kotlin: (element) => `List<${element}>`,
  scala: (element) => `Array[${element}]`,
  swift: (element) => `[${element}]`,
  python3: (element) => `List[${element}]`,
  python: (element) => `List[${element}]`,
  typescript: (element) => `${element}[]`,
  javascript: (element) => `${element}[]`,
  elixir: (element) => `list(${element})`,
  erlang: (element) => `[${element}]`,
  racket: (element) => `(listof ${element})`,
  ruby: () => 'Array',
  php: () => 'array',
};

function dynamicType(language: LanguageId, type: 'any' | 'object'): string {
  return DYNAMIC[language]?.[type] ?? 'any';
}

function nodeType(language: LanguageId, type: 'ListNode' | 'TreeNode'): string {
  return NODES[language]?.[type] ?? type;
}

function scalarType(language: LanguageId, type: ValueType): string {
  return SCALARS[language]?.[type] ?? type;
}

function arrayType(language: LanguageId, type: ValueType): string {
  return ARRAY_WRAPPERS[language](nativeType(language, elementType(type)));
}

/** The native type text for one driver type, or an empty string when untyped. */
export function nativeType(language: LanguageId, type: ValueType): string {
  if (type === 'void') return 'void';
  if (isDynamicType(type)) return dynamicType(language, type);
  if (type === 'ListNode' || type === 'TreeNode') return nodeType(language, type);
  if (type.endsWith('[]')) return arrayType(language, type);
  return scalarType(language, type);
}

/**
 * Languages whose functions are snake_case. LeetCode itself spells Rust, Ruby
 * and Python entry points this way in its own starter snippets (Rust's
 * `non_snake_case` lint makes camelCase a warning); Elixir and Erlang follow
 * the same convention.
 */
const SNAKE_CASE_LANGUAGES = new Set<LanguageId>(['rust', 'ruby', 'python', 'python3', 'elixir', 'erlang']);

/** Languages whose methods are PascalCase (.NET's framework design guidelines). */
const PASCAL_CASE_LANGUAGES = new Set<LanguageId>(['csharp']);

/** Racket's identifiers are kebab-case. */
const KEBAB_CASE_LANGUAGES = new Set<LanguageId>(['racket']);

/** `twoSum` -> `two_sum`; acronyms stay one word (`getHTTPResponse` -> `get_http_response`). */
function toSnakeCase(name: string): string {
  return name
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1_$2')
    .replace(/[-\s]+/g, '_')
    .toLowerCase();
}

/** `two_sum` -> `TwoSum`; existing camelCase is only capitalized. */
function toPascalCase(name: string): string {
  const camel = name.replace(/[-_\s]+(.)?/g, (_match, char: string | undefined) =>
    char ? char.toUpperCase() : '',
  );
  return `${camel.charAt(0).toUpperCase()}${camel.slice(1)}`;
}

/**
 * The entry point's name in a language's own convention.
 *
 * The canonical name stays LeetCode's camelCase (`twoSum`); each language
 * spells it the way its ecosystem does. That keeps starter templates
 * idiomatic (Rust's `non_snake_case` warning, .NET's PascalCase methods) and
 * matches LeetCode's own per-language starter snippets.
 */
export function entryName(language: LanguageId, functionName: string): string {
  if (SNAKE_CASE_LANGUAGES.has(language)) return toSnakeCase(functionName);
  if (PASCAL_CASE_LANGUAGES.has(language)) return toPascalCase(functionName);
  if (KEBAB_CASE_LANGUAGES.has(language)) return toSnakeCase(functionName).replace(/_/g, '-');
  return functionName;
}

/** One parameter declaration in the language's own syntax. */
function paramDeclaration(language: LanguageId, param: ParamSpec): string {
  const type = nativeType(language, param.type);
  switch (language) {
    case 'go':
      return `${param.name} ${type}`;
    case 'kotlin':
    case 'swift':
    case 'rust':
    case 'scala':
    case 'typescript':
      return `${param.name}: ${type}`;
    // Python annotates parameters after their names, LeetCode-style.
    case 'python':
    case 'python3':
      return `${param.name}: ${type}`;
    // Elixir keeps bare names: its `def` line is what the signature lock
    // anchors on, and the typespec is written unnamed. Racket contracts bind
    // the name and type inside the parameter list.
    case 'elixir':
      return param.name;
    case 'racket':
      return `(${param.name} ${type})`;
    default:
      return `${type} ${param.name}`;
  }
}

/** C parameters plus LeetCode's size companions for arrays and matrices. */
function cParams(params: ParamSpec[]): string[] {
  return params.flatMap((param) => {
    const args = [paramDeclaration('c', param)];
    if (!param.type.endsWith('[]')) return args;
    args.push(`int ${param.name}Size`);
    if (elementType(param.type).endsWith('[]')) args.push(`int* ${param.name}ColSize`);
    return args;
  });
}

/**
 * The entry point a driver calls: the method/function name together with its
 * argument declarations, spelled natively for the language. C follows
 * LeetCode's convention, so an array return adds the `int* returnSize`
 * out-param and an empty argument list becomes `void`.
 */
export function entryPointFor(
  language: LanguageId,
  spec: DriverSpec,
): { name: string; args: string } {
  const args =
    language === 'c'
      ? cParams(spec.params)
      : spec.params.map((param) => paramDeclaration(language, param));
  if (language === 'c') {
    if (spec.returns.endsWith('[]')) args.push('int* returnSize');
    if (!args.length) args.push('void');
  }
  // Racket contracts are space-separated inside the parameter list.
  const separator = language === 'racket' ? ' ' : ', ';
  return { name: entryName(language, spec.functionName), args: args.join(separator) };
}
