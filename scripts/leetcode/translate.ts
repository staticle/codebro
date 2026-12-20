/**
 * English translations for the doocs sets published in Chinese.
 *
 * doocs/leetcode carries `lcof`, `lcof2`, `lcci`, `lcp` and `lcs` in Chinese, but
 * the playground shows English only. Every string the problem panel displays is
 * looked up in the translation memory (`translations.db`) by its exact source
 * text, so a string is translated once and reused across re-extracts, re-verifies
 * and re-ingests. This module enumerates the strings, applies the lookups and
 * reports what is still untranslated.
 */
import type { RawProblem } from './model';

/** Looks up the English text for a source string, or `undefined` when untranslated. */
export type Lookup = (source: string) => string | undefined;

/** Where a translatable string appears, so a translator has the context. */
type StringField =
  | 'title'
  | 'displayId'
  | 'category'
  | 'description'
  | 'constraint'
  | 'tag'
  | 'example.input'
  | 'example.output'
  | 'example.explanation';

/** One string the problem panel shows. */
interface TranslatableString {
  field: StringField;
  text: string;
}

/**
 * CJK ideographs, kana and hangul, plus the punctuation and fullwidth forms the
 * Chinese statements mix in. Latin text in a Chinese statement is left alone, so
 * a match here always means untranslated source text. The compatibility forms
 * (`U+FE30..U+FE4F`) are excluded on purpose: they carry box-drawing characters
 * like `﹈`, which English diagrams such as `dinner-plate-stacks` use.
 */
const CJK =
  /[ᄀ-ᇿ　-〿぀-ヿ㐀-䶿一-鿿가-힯豈-﫿＀-￯]/;

/** True when `text` contains a character the playground should not show. */
function hasCjk(text: string): boolean {
  return CJK.test(text);
}

/** Every string of `problem` the panel shows, in a stable order. */
function translatableStrings(problem: RawProblem): TranslatableString[] {
  const strings: TranslatableString[] = [];
  const add = (field: StringField, text: string | undefined): void => {
    if (text !== undefined && text !== '') strings.push({ field, text });
  };
  add('title', problem.title);
  add('displayId', problem.displayId);
  add('category', problem.category);
  add('description', problem.description);
  for (const constraint of problem.constraints) add('constraint', constraint);
  for (const tag of problem.tags) add('tag', tag);
  for (const example of problem.examples) {
    add('example.input', example.input);
    add('example.output', example.output);
    add('example.explanation', example.explanation);
  }
  return strings;
}

/** The strings of `problem` that contain Chinese and have no translation yet. */
export function untranslatedStrings(problem: RawProblem, lookup: Lookup): TranslatableString[] {
  return translatableStrings(problem).filter(
    ({ text }) => hasCjk(text) && lookup(text) === undefined,
  );
}

/**
 * Percent-encodes the non-ASCII characters inside markdown link targets. doocs
 * keeps its images under Chinese directory names, so a translated statement would
 * otherwise still carry Chinese text in its `![alt](url)` targets; encoding leaves
 * the URL equivalent and the image working.
 */
function encodeLinkTargets(text: string): string {
  return text.replace(/\]\(([^)]*)\)/g, (_match, target: string) => {
    const encoded = target.replace(/[^\x00-\x7f]/gu, (char) => encodeURIComponent(char));
    return `](${encoded})`;
  });
}

/** Returns `problem` with every translated string replaced by its English text. */
export function applyTranslation(problem: RawProblem, lookup: Lookup): RawProblem {
  const translate = (text: string): string =>
    hasCjk(text) ? encodeLinkTargets(lookup(text) ?? text) : text;
  const translateOptional = (text: string | undefined): string | undefined =>
    text === undefined ? undefined : translate(text);
  const displayId = translateOptional(problem.displayId);
  return {
    ...problem,
    title: translate(problem.title),
    ...(displayId === undefined ? {} : { displayId }),
    category: translate(problem.category),
    description: translate(problem.description),
    constraints: problem.constraints.map(translate),
    tags: problem.tags.map(translate),
    examples: problem.examples.map((example) => {
      const explanation = translateOptional(example.explanation);
      return {
        input: translate(example.input),
        output: translate(example.output),
        ...(explanation === undefined ? {} : { explanation }),
      };
    }),
  };
}

/** Every path inside `value` whose string content still contains CJK text. */
export function findCjk(value: unknown, at = ''): string[] {
  if (typeof value === 'string') return hasCjk(value) ? [at] : [];
  if (Array.isArray(value)) return value.flatMap((item, index) => findCjk(item, `${at}[${index}]`));
  if (value && typeof value === 'object') {
    return Object.entries(value).flatMap(([key, item]) =>
      findCjk(item, at ? `${at}.${key}` : key),
    );
  }
  return [];
}
