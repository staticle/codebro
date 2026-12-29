/**
 * The shared syntax palette: one tag-to-class mapping used by the editor and
 * the LSP popover fences, colored through the mode-aware `--cb-tok-*`
 * variables. This module has no language dependencies, so the editor core can
 * import it without pulling in any grammar package.
 */
import { HighlightStyle } from '@codemirror/language';
import type { Extension } from '@codemirror/state';
import { EditorView } from '@codemirror/view';
import { tags } from '@lezer/highlight';

export const MONO_FONT =
  '"Cascadia Code", "JetBrains Mono", "Fira Code", "SF Mono", Menlo, Consolas, monospace';

/** Class names emitted into tooltip code fences; the theme below colors them. */
const TOKEN = {
  keyword: 'cm-tok-keyword',
  string: 'cm-tok-string',
  comment: 'cm-tok-comment',
  number: 'cm-tok-number',
  function: 'cm-tok-function',
  type: 'cm-tok-type',
  variable: 'cm-tok-variable',
  constant: 'cm-tok-constant',
  operator: 'cm-tok-operator',
  punctuation: 'cm-tok-punctuation',
  meta: 'cm-tok-meta',
  escape: 'cm-tok-escape',
  invalid: 'cm-tok-invalid',
  tag: 'cm-tok-tag',
  attribute: 'cm-tok-attribute',
} as const;

/**
 * The tag-to-class token mapping shared by popover fences and the editor: the
 * classes carry no colors here, `tokenPalette` below resolves them from the
 * mode-aware `--cb-tok-*` variables, so one mapping serves both palettes.
 */
export const tokenHighlightStyle = HighlightStyle.define([
  { tag: [tags.keyword, tags.controlKeyword, tags.definitionKeyword, tags.moduleKeyword, tags.operatorKeyword, tags.self, tags.modifier], class: TOKEN.keyword },
  { tag: [tags.string, tags.special(tags.string), tags.regexp, tags.character, tags.attributeValue, tags.literal], class: TOKEN.string },
  { tag: [tags.comment, tags.lineComment, tags.blockComment, tags.docComment], class: TOKEN.comment },
  { tag: [tags.number, tags.integer, tags.float], class: TOKEN.number },
  { tag: [tags.function(tags.variableName), tags.function(tags.propertyName), tags.function(tags.definition(tags.variableName)), tags.function(tags.definition(tags.propertyName)), tags.definition(tags.function(tags.variableName)), tags.definition(tags.function(tags.propertyName)), tags.macroName], class: TOKEN.function },
  { tag: [tags.typeName, tags.className, tags.namespace, tags.standard(tags.typeName)], class: TOKEN.type },
  { tag: [tags.variableName, tags.propertyName, tags.name, tags.labelName, tags.definition(tags.variableName), tags.local(tags.variableName)], class: TOKEN.variable },
  { tag: tags.attributeName, class: TOKEN.attribute },
  { tag: [tags.bool, tags.null, tags.atom, tags.constant(tags.name), tags.constant(tags.variableName), tags.constant(tags.propertyName)], class: TOKEN.constant },
  { tag: [tags.operator, tags.derefOperator, tags.arithmeticOperator, tags.logicOperator, tags.bitwiseOperator, tags.compareOperator, tags.updateOperator, tags.definitionOperator, tags.typeOperator, tags.controlOperator], class: TOKEN.operator },
  { tag: [tags.punctuation, tags.separator, tags.bracket, tags.angleBracket, tags.squareBracket, tags.paren, tags.brace], class: TOKEN.punctuation },
  { tag: [tags.meta, tags.annotation, tags.processingInstruction, tags.documentMeta], class: TOKEN.meta },
  { tag: tags.escape, class: TOKEN.escape },
  { tag: tags.invalid, class: TOKEN.invalid },
  { tag: tags.tagName, class: TOKEN.tag },
]);

/**
 * The syntax token colors. Later rules win when a span carries two classes,
 * so the more specific function/type/tag colors come after the generic
 * variable color. Every value is a CSS variable resolved from `data-theme`,
 * so the editor and the popovers switch palettes with the app mode. Shared:
 * the editor theme includes it as well as the popovers, and read-only sample
 * editors get it through the editor theme.
 */
export const tokenPalette: Extension = EditorView.baseTheme({
  [`.${TOKEN.variable}`]: { color: 'var(--cb-tok-variable)' },
  [`.${TOKEN.function}`]: { color: 'var(--cb-tok-function)' },
  [`.${TOKEN.type}`]: { color: 'var(--cb-tok-type)' },
  [`.${TOKEN.keyword}`]: { color: 'var(--cb-tok-keyword)' },
  [`.${TOKEN.constant}`]: { color: 'var(--cb-tok-constant)' },
  [`.${TOKEN.string}`]: { color: 'var(--cb-tok-string)' },
  [`.${TOKEN.number}`]: { color: 'var(--cb-tok-number)' },
  [`.${TOKEN.comment}`]: { color: 'var(--cb-tok-comment)' },
  [`.${TOKEN.operator}`]: { color: 'var(--cb-tok-operator)' },
  [`.${TOKEN.punctuation}`]: { color: 'var(--cb-tok-punctuation)' },
  [`.${TOKEN.meta}`]: { color: 'var(--cb-tok-meta)' },
  [`.${TOKEN.escape}`]: { color: 'var(--cb-tok-escape)' },
  [`.${TOKEN.invalid}`]: { color: 'var(--cb-tok-invalid)' },
  [`.${TOKEN.tag}`]: { color: 'var(--cb-tok-tag)' },
  [`.${TOKEN.attribute}`]: { color: 'var(--cb-tok-attribute)' },
});
