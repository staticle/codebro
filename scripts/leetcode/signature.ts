/**
 * Derives a problem's driver signature from LeetCode's code snippets.
 *
 * `result.json` carries the starter snippet for every language, which is the
 * authoritative source for the entry point's name and argument shapes. Python
 * is preferred (camelCase names and full annotations), Java supplies the types
 * Python leaves unannotated, and C++/Go/JS are fallbacks for the handful of
 * problems without either.
 */
import { splitTopLevelQuoted } from '../../src/engine/driver/text';
import { parseValueType } from '../../src/engine/driver/types';

export interface Signature {
  functionName: string;
  params: { name: string; type: string }[];
  returns?: string;
}

interface SignatureResult {
  signature?: Signature;
  /** Why no signature could be derived, when it could not. */
  skip?: string;
}

/** Python type spellings normalized for the driver schema: `Optional[X]` and `X | None` are `X`. */
function pythonType(text: string): string {
  let type = text.replace(/['"]/g, '').trim();
  const optional = /^Optional\[([\s\S]+)\]$/.exec(type);
  if (optional) type = optional[1].trim();
  const nullable = /^(.+?)\s*\|\s*(?:None|null)$/.exec(type);
  if (nullable) type = nullable[1].trim();
  return type;
}

/** Parses `name: type = default` into its name and type text. */
function pythonParam(text: string): { name: string; type?: string } | undefined {
  const cleaned = text.replace(/^\*+/, '').trim();
  if (!cleaned || cleaned === 'self' || cleaned === 'cls') return undefined;
  const withoutDefault = cleaned.split('=')[0].trim();
  const colon = withoutDefault.indexOf(':');
  if (colon < 0) return { name: withoutDefault };
  return {
    name: withoutDefault.slice(0, colon).trim(),
    type: pythonType(withoutDefault.slice(colon + 1)),
  };
}

/** The first non-`__init__` method of a `Solution` class in a Python snippet. */
function pythonSignature(snippet: string): SignatureResult {
  if (!/\bclass\s+Solution\b/.test(snippet)) {
    return { skip: 'not a Solution class problem' };
  }
  const pattern =
    /def\s+(\w+)\s*\(\s*self\s*(?:,\s*([\s\S]*?))?\)\s*(?:->\s*([^\n:]+?))?\s*:/;
  const match = pattern.exec(snippet);
  if (!match) return { skip: 'no Solution method in the Python snippet' };
  if (match[1] === '__init__') return { skip: 'design problem (constructor entry point)' };
  const params = splitTopLevelQuoted(match[2] ?? '')
    .map(pythonParam)
    .filter((param): param is { name: string; type?: string } => Boolean(param));
  const returns = match[3]?.trim();
  return {
    signature: {
      functionName: match[1],
      params: params.map((param) => ({ name: param.name, type: param.type ?? '' })),
      ...(returns ? { returns: pythonType(returns) } : {}),
    },
  };
}

/** Parses `TYPE name` (Java/C++/C#/Go) from the right. */
function typedParam(text: string): { name: string; type?: string } | undefined {
  const cleaned = text.replace(/^\s*(?:final|const|ref|out|in)\s+/, '').trim();
  const match = /^(.*?)\s*([A-Za-z_]\w*)\s*(?:=\s*.*)?$/.exec(cleaned);
  if (!match) return undefined;
  const type = match[1].replace(/[&*]+$/, '').trim();
  return { name: match[2], type: type || undefined };
}

/** Java signature: `public RET name(TYPE a, TYPE b)`. */
function javaSignature(snippet: string): SignatureResult {
  const pattern =
    /\bpublic\s+(?:static\s+)?([\w$.]+(?:\s*<[^;{}()]*>)?(?:\s*\[\s*\])*)\s+(\w+)\s*\(([^)]*)\)/;
  const match = pattern.exec(snippet);
  if (!match) return { skip: 'no public method in the Java snippet' };
  const params = splitTopLevelQuoted(match[3])
    .map(typedParam)
    .filter((param): param is { name: string; type?: string } => Boolean(param));
  return {
    signature: {
      functionName: match[2],
      params: params.map((param) => ({ name: param.name, type: param.type ?? '' })),
      returns: match[1].replace(/\s+/g, ''),
    },
  };
}

/** C++ signature: `RET name(vector<int>& nums, int k)`. */
function cppSignature(snippet: string): SignatureResult {
  const pattern = /(?:^|\n)\s*([\w:]+(?:\s*<[^\n;{}()]*>)?(?:\s*[&*]+)?)\s+(\w+)\s*\(([^)]*)\)\s*\{/;
  const match = pattern.exec(snippet);
  if (!match) return { skip: 'no method in the C++ snippet' };
  const params = splitTopLevelQuoted(match[3])
    .map(typedParam)
    .filter((param): param is { name: string; type?: string } => Boolean(param));
  return {
    signature: {
      functionName: match[2],
      params: params.map((param) => ({ name: param.name, type: param.type ?? '' })),
      returns: match[1].replace(/\s+/g, ''),
    },
  };
}

/** Go signature: `func name(nums []int, k int) []int`. */
function goSignature(snippet: string): SignatureResult {
  const pattern = /func\s+(\w+)\s*\(([^)]*)\)\s*([^{]+)\{/;
  const match = pattern.exec(snippet);
  if (!match) return { skip: 'no function in the Go snippet' };
  const params = splitTopLevelQuoted(match[2])
    .map((text) => {
      const parts = text.split(/\s+/);
      if (parts.length < 2) return { name: parts[0], type: undefined };
      return { name: parts[parts.length - 1], type: parts.slice(0, -1).join(' ') };
    })
    .filter((param) => Boolean(param.name));
  return {
    signature: {
      functionName: match[1],
      params,
      returns: match[3].trim(),
    },
  };
}

/** JS/TS signature: the function name and parameter names, without types. */
function jsSignature(snippet: string): SignatureResult {
  const functionPattern = /(?:var|let|const|function)\s+(\w+)\s*(?:=\s*function\s*)?\(([^)]*)\)/;
  const match = functionPattern.exec(snippet);
  if (!match) return { skip: 'no function in the JavaScript snippet' };
  return {
    signature: {
      functionName: match[1],
      params: splitTopLevelQuoted(match[2]).map((name) => ({ name, type: '' })),
    },
  };
}

/** Removes comment lines so commented-out signatures are not parsed. */
function stripLineComments(snippet: string): string {
  return snippet
    .split('\n')
    .filter((line) => !/^\s*#/.test(line))
    .join('\n');
}

/** Removes block and line comments from a C-family snippet. */
function stripBlockComments(snippet: string): string {
  return snippet.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
}

/** Parsers in preference order; the first one that finds a method wins. */
const PARSERS: {
  lang: string;
  strip: (snippet: string) => string;
  parse: (snippet: string) => SignatureResult;
}[] = [
  { lang: 'python3', strip: stripLineComments, parse: pythonSignature },
  { lang: 'java', strip: stripBlockComments, parse: javaSignature },
  { lang: 'cpp', strip: stripBlockComments, parse: cppSignature },
  { lang: 'golang', strip: stripBlockComments, parse: goSignature },
  { lang: 'javascript', strip: stripBlockComments, parse: jsSignature },
];

/** Fills parameter types from a second signature when the first leaves them blank. */
function fillTypes(primary: Signature, secondary: Signature | undefined): Signature {
  if (!secondary || secondary.params.length !== primary.params.length) return primary;
  return {
    ...primary,
    params: primary.params.map((param, index) => ({
      name: param.name,
      type: param.type || secondary.params[index].type || '',
    })),
  };
}

/** Types the driver models as dynamic on purpose (`any`, `object`, JSON). */
function isPlainDynamic(text: string): boolean {
  return /^(?:any|unknown|dynamic|object|dict|map|json|interface)$/i.test(text.replace(/[\s'"]/g, ''));
}

/** Type spellings the driver has no runtime shape for. */
const UNSUPPORTED_TYPE = /['"]|\bNode\b|\bCallable\b|\bFunction\b|\bIterator\b|\bPoint\b|\bEmployee\b|\bNestedInteger\b|\bMountainArray\b|\bBinaryMatrix\b|\bArrayReader\b|\bImmutableListNode\b/;

/** True when the problem needs a type the playground's driver cannot carry. */
function unsupportedType(signature: Signature): string | undefined {
  for (const param of signature.params) {
    const text = param.type.trim();
    if (!text) continue;
    if (UNSUPPORTED_TYPE.test(text.replace(/ListNode|TreeNode/g, ''))) {
      return `unsupported parameter type ${text}`;
    }
    if (parseValueType(text) === 'any' && !isPlainDynamic(text)) {
      return `unsupported parameter type ${text}`;
    }
  }
  const returns = signature.returns?.trim();
  if (returns) {
    if (parseValueType(returns) === 'void') return 'in-place problem (void return)';
    if (UNSUPPORTED_TYPE.test(returns.replace(/ListNode|TreeNode/g, ''))) {
      return `unsupported return type ${returns}`;
    }
    if (parseValueType(returns) === 'any' && !isPlainDynamic(returns)) {
      return `unsupported return type ${returns}`;
    }
  }
  return undefined;
}

/** Derives the driver signature for one problem's snippets. */
export function deriveSignature(snippets: Record<string, string>): SignatureResult {
  const parsed = PARSERS.map(({ lang, strip, parse }) => ({
    lang,
    result: snippets[lang] ? parse(strip(snippets[lang])) : { skip: 'no snippet' },
  }));
  const primaryIndex = parsed.findIndex((entry) => entry.result.signature);
  const primary = parsed[primaryIndex]?.result.signature;
  if (!primary) {
    return {
      skip: parsed.find((entry) => entry.result.skip && entry.result.skip !== 'no snippet')?.result.skip ??
        'no code snippet',
    };
  }
  const secondary = parsed
    .filter((entry, index) => index !== primaryIndex && entry.result.signature)
    .find((entry) => entry.result.signature?.params.length === primary.params.length)?.result.signature;
  const withTypes = fillTypes(primary, secondary);
  const unsupported = unsupportedType(withTypes);
  if (unsupported) return { skip: unsupported };
  return { signature: withTypes };
}
