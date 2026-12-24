/**
 * Monaco-style LSP popovers for CodeMirror 6.
 *
 * `lspPopover()` is the component's extension: a base theme that gives LSP
 * tooltips Monaco's dark hover chrome (background, border, radius, shadow,
 * compact padding and scrolling) plus the markdown and token styles below.
 * `renderLspMarkup` renders the body shared by hover tooltips, completion item
 * info and the diagnostics block above a hover.
 *
 * The renderer is language-agnostic: fenced code is parsed with the same
 * CodeMirror language the editor uses (`languageFor`) and highlighted with the
 * shared `tokenHighlightStyle`, whose classes the editor colors too.
 */
import { HighlightStyle } from '@codemirror/language';
import type { Extension } from '@codemirror/state';
import { EditorView } from '@codemirror/view';
import { highlightTree, tags } from '@lezer/highlight';
import type { LanguageId } from '../types';
import { languageFor } from './languages';

export type MarkupKind = 'markdown' | 'plaintext';

const MONO_FONT =
  '"Cascadia Code", "JetBrains Mono", "Fira Code", "SF Mono", Menlo, Consolas, monospace';

/** Fence aliases (```ts) to the language ids codebro knows. */
const FENCES: Record<string, LanguageId> = {
  c: 'c',
  h: 'c',
  cpp: 'cpp',
  'c++': 'cpp',
  cc: 'cpp',
  cxx: 'cpp',
  hpp: 'cpp',
  hxx: 'cpp',
  java: 'java',
  kotlin: 'kotlin',
  kt: 'kotlin',
  kts: 'kotlin',
  python: 'python',
  py: 'python',
  python3: 'python3',
  javascript: 'javascript',
  js: 'javascript',
  jsx: 'javascript',
  mjs: 'javascript',
  cjs: 'javascript',
  typescript: 'typescript',
  ts: 'typescript',
  tsx: 'typescript',
  mts: 'typescript',
  cts: 'typescript',
  csharp: 'csharp',
  cs: 'csharp',
  'c#': 'csharp',
  go: 'go',
  golang: 'go',
  rust: 'rust',
  rs: 'rust',
  ruby: 'ruby',
  rb: 'ruby',
  php: 'php',
  dart: 'dart',
  scala: 'scala',
  sc: 'scala',
  elixir: 'elixir',
  ex: 'elixir',
  exs: 'elixir',
  erlang: 'erlang',
  erl: 'erlang',
  racket: 'racket',
  rkt: 'racket',
  scheme: 'racket',
  scm: 'racket',
  swift: 'swift',
};

/* ------------------------------ Dark+ palette ------------------------------ */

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

/* -------------------------------- inline ---------------------------------- */

const LIST_ITEM = /^\s*(?:[-*+]|\d+[.)])\s+/;
const HEADING = /^\s*(#{1,6})\s+(.*)$/;
const FENCE_OPEN = /^\s*(`{3,}|~{3,})\s*([\w+#.-]*)/;
const FENCE_CLOSE = /^\s*(`{3,}|~{3,})\s*$/;

/**
 * Inline tokens, in precedence order: code spans, bold, emphasis, markdown
 * links, JSDoc links and bare URLs. Underscore emphasis only matches outside
 * words so identifiers such as `foo_bar_baz` are left alone.
 */
const INLINE = new RegExp(
  [
    '(?<code>`[^`]+`)',
    '(?<bold>\\*\\*[^*]+\\*\\*|(?<![\\w])__[^_]+__(?![\\w]))',
    '(?<em>\\*[^*]+\\*|(?<![\\w])_[^_]+_(?![\\w]))',
    '(?<mdlink>\\[(?<label>[^\\]]+)\\]\\((?<href>[^)\\s]+)(?:\\s+"[^"]*")?\\))',
    '(?<jsdoc>\\{@link(?:code|plain)?\\s+(?<jsdocHref>[^\\s|}]+)(?:\\s*\\|\\s*(?<jsdocLabel>[^}]+)|\\s+(?<jsdocLabel2>[^}]+))?\\})',
    '(?<url>https?:\\/\\/[^\\s<>)}\\]]*[^\\s<>)}\\].,;:!?])',
  ].join('|'),
  'g',
);

const SAFE_PROTOCOLS = new Set(['http:', 'https:', 'mailto:']);

/** Normalizes a link target, or returns null for relative and unsafe URLs. */
function safeHref(raw: string): string | null {
  try {
    const url = new URL(raw);
    return SAFE_PROTOCOLS.has(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

function anchor(href: string, label: string): Node {
  const safe = safeHref(href);
  if (!safe) return document.createTextNode(label);
  const link = document.createElement('a');
  link.href = safe;
  link.textContent = label;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  return link;
}

function inlineCode(text: string): Node {
  const code = document.createElement('code');
  code.textContent = text;
  return code;
}

function emphasisNode(tag: 'strong' | 'em', text: string): Node {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

function styleToken(groups: Record<string, string | undefined>): Node | null {
  if (groups.code) return inlineCode(groups.code.slice(1, -1));
  if (groups.bold) return emphasisNode('strong', groups.bold.slice(2, -2));
  if (groups.em) return emphasisNode('em', groups.em.slice(1, -1));
  return null;
}

function linkToken(groups: Record<string, string | undefined>): Node | null {
  if (groups.mdlink && groups.href && groups.label) return anchor(groups.href, groups.label);
  if (groups.jsdoc && groups.jsdocHref) {
    return anchor(groups.jsdocHref, groups.jsdocLabel ?? groups.jsdocLabel2 ?? groups.jsdocHref);
  }
  if (groups.url) return anchor(groups.url, groups.url);
  return null;
}

function tokenNode(groups: Record<string, string | undefined>): Node | null {
  return styleToken(groups) ?? linkToken(groups);
}

/** Appends inline text, replacing markdown tokens with safe DOM nodes. */
function appendInline(parent: Element, text: string): void {
  let last = 0;
  for (const match of text.matchAll(INLINE)) {
    const at = match.index ?? 0;
    if (at > last) parent.append(text.slice(last, at));
    const node = tokenNode(match.groups ?? {});
    parent.append(node ?? match[0]);
    last = at + match[0].length;
  }
  if (last < text.length) parent.append(text.slice(last));
}

/* ---------------------------- fenced code blocks --------------------------- */

function highlight(target: HTMLElement, code: string, alias: string): void {
  const id = FENCES[alias.toLowerCase()];
  const language = id ? languageFor(id) : null;
  if (!language) {
    target.textContent = code;
    return;
  }
  try {
    const tree = language.parser.parse(code);
    let pos = 0;
    highlightTree(tree, tokenHighlightStyle, (from, to, classes) => {
      if (from > pos) target.append(code.slice(pos, from));
      const span = document.createElement('span');
      span.className = classes;
      span.textContent = code.slice(from, to);
      target.append(span);
      pos = to;
    });
    if (pos < code.length) target.append(code.slice(pos));
  } catch {
    // A parser must never break the popover; show the fence as plain text.
    target.textContent = code;
  }
}

function isFenceClose(line: string, marker: string): boolean {
  const match = FENCE_CLOSE.exec(line);
  return !!match && match[1][0] === marker[0] && match[1].length >= marker.length;
}

function renderFence(
  root: HTMLElement,
  lines: string[],
  start: number,
  marker: string,
  alias: string,
): number {
  const code: string[] = [];
  let index = start + 1;
  while (index < lines.length && !isFenceClose(lines[index], marker)) {
    code.push(lines[index]);
    index += 1;
  }
  const pre = document.createElement('pre');
  const codeEl = document.createElement('code');
  highlight(codeEl, code.join('\n'), alias);
  pre.append(codeEl);
  root.append(pre);
  return index < lines.length ? index + 1 : index;
}

/* ------------------------------ block markup ------------------------------- */

function isBlockStart(line: string): boolean {
  return FENCE_OPEN.test(line) || LIST_ITEM.test(line) || HEADING.test(line);
}

function renderHeading(root: HTMLElement, line: string): void {
  const match = HEADING.exec(line);
  if (!match) return;
  const heading = document.createElement(`h${match[1].length}`);
  appendInline(heading, match[2]);
  root.append(heading);
}

function renderList(root: HTMLElement, lines: string[], start: number): number {
  const ordered = /^\s*\d+[.)]\s+/.test(lines[start]);
  const list = document.createElement(ordered ? 'ol' : 'ul');
  let index = start;
  while (index < lines.length && LIST_ITEM.test(lines[index])) {
    const item = document.createElement('li');
    appendInline(item, lines[index].replace(LIST_ITEM, ''));
    list.append(item);
    index += 1;
  }
  root.append(list);
  return index;
}

function renderParagraph(root: HTMLElement, lines: string[], start: number): number {
  const text: string[] = [];
  let index = start;
  while (index < lines.length && lines[index].trim() && !isBlockStart(lines[index])) {
    text.push(lines[index].trim());
    index += 1;
  }
  const paragraph = document.createElement('p');
  appendInline(paragraph, text.join(' '));
  root.append(paragraph);
  return index;
}

function renderBlocks(root: HTMLElement, lines: string[]): void {
  let index = 0;
  while (index < lines.length) {
    const line = lines[index];
    if (!line.trim()) {
      index += 1;
      continue;
    }
    const fence = FENCE_OPEN.exec(line);
    if (fence) {
      index = renderFence(root, lines, index, fence[1], fence[2]);
      continue;
    }
    if (LIST_ITEM.test(line)) {
      index = renderList(root, lines, index);
      continue;
    }
    if (HEADING.test(line)) {
      renderHeading(root, line);
      index += 1;
      continue;
    }
    index = renderParagraph(root, lines, index);
  }
}

/* ------------------------------- component -------------------------------- */

/** Renders LSP markup (markdown or plaintext) into a detached popover body. */
export function renderLspMarkup(value: string, kind: MarkupKind = 'markdown'): HTMLElement {
  const root = document.createElement('div');
  root.className = 'cm-lsp-markup';
  if (kind === 'plaintext') {
    root.classList.add('cm-lsp-markup-plain');
    root.textContent = value;
    return root;
  }
  renderBlocks(root, value.replace(/\r\n?/g, '\n').split('\n'));
  return root;
}

/**
 * Creates the hover body that holds a markup body. The chrome lives on
 * CodeMirror's hover tooltip wrapper (see `lspPopover()`), so this shell is
 * just a plain container inside that surface.
 */
export function renderLspPopover(): HTMLElement {
  const dom = document.createElement('div');
  dom.className = 'cm-lsp-popover';
  return dom;
}

/** Monaco's light hover widget: near-white background, grey border, rounded corners. */
const chrome = {
  backgroundColor: 'var(--cb-pop-bg)',
  border: '1px solid var(--cb-pop-border)',
  borderRadius: '4px',
  boxShadow: 'var(--cb-pop-shadow)',
  color: 'var(--cb-pop-text)',
  padding: '4px 8px',
  maxWidth: '640px',
  maxHeight: '360px',
  overflow: 'auto',
  fontSize: '12px',
  lineHeight: '1.5',
  boxSizing: 'border-box',
};

const lspPopoverTheme = EditorView.baseTheme({
  '.cm-tooltip': { fontFamily: MONO_FONT },
  /* The chrome belongs to CodeMirror's hover tooltip wrapper: the lint
     tooltip and this popover are sections of the same wrapper, so painting
     only the inner element would leave the two halves different colors.
     Completion info is a separate tooltip and gets the chrome directly. The
     doubled `.cm-tooltip` outranks @codemirror/autocomplete's own
     `.cm-tooltip.cm-completionInfo` base theme. */
  '.cm-tooltip.cm-tooltip-hover': chrome,
  /* The severity stripe duplicates the editor's colored underline and squeezes
     the message; the tooltip stays a plain surface, with the error text itself
     carrying the severity color. */
  '.cm-tooltip-lint .cm-diagnostic': { borderLeft: 'none' },
  '.cm-tooltip-lint .cm-diagnostic-error .cm-diagnosticText': { color: 'var(--cb-hard)' },
  '& .cm-tooltip.cm-tooltip.cm-completionInfo': {
    ...chrome,
    maxWidth: '480px',
    maxHeight: '320px',
    whiteSpace: 'normal',
  },

  /* Markdown body. */
  '.cm-lsp-markup': {
    color: 'var(--cb-pop-text)',
    fontSize: '12px',
    lineHeight: '1.5',
    whiteSpace: 'normal',
    overflowWrap: 'anywhere',
  },
  '.cm-lsp-markup > :first-child': { marginTop: '0' },
  '.cm-lsp-markup > :last-child': { marginBottom: '0' },
  '.cm-lsp-markup p': { margin: '0 0 6px' },
  '.cm-lsp-markup h1, .cm-lsp-markup h2, .cm-lsp-markup h3, .cm-lsp-markup h4, .cm-lsp-markup h5, .cm-lsp-markup h6': {
    margin: '8px 0 4px',
    fontWeight: '600',
    lineHeight: '1.3',
    color: 'var(--cb-heading)',
  },
  '.cm-lsp-markup h1': { fontSize: '1.35em' },
  '.cm-lsp-markup h2': { fontSize: '1.25em' },
  '.cm-lsp-markup h3': { fontSize: '1.15em' },
  '.cm-lsp-markup h4, .cm-lsp-markup h5, .cm-lsp-markup h6': { fontSize: '1em' },
  '.cm-lsp-markup ul, .cm-lsp-markup ol': { margin: '0 0 6px', paddingLeft: '18px' },
  '.cm-lsp-markup li': { margin: '1px 0' },
  '.cm-lsp-markup code': {
    fontFamily: MONO_FONT,
    fontSize: '0.92em',
    backgroundColor: 'var(--cb-code-inline)',
    borderRadius: '4px',
    padding: '0 3px',
  },
  '.cm-lsp-markup pre': {
    margin: '6px 0',
    padding: '6px 8px',
    // Same color as the tooltip behind it; the border alone frames the fence.
    backgroundColor: 'transparent',
    border: '1px solid var(--cb-border)',
    borderRadius: '4px',
    overflowX: 'auto',
    whiteSpace: 'pre',
  },
  '.cm-lsp-markup pre code': {
    backgroundColor: 'transparent',
    padding: '0',
    fontSize: '11px',
    lineHeight: '1.45',
  },
  '.cm-lsp-markup a': { color: 'var(--cb-blue)', textDecoration: 'none', cursor: 'pointer' },
  '.cm-lsp-markup a:hover': { textDecoration: 'underline' },
  '.cm-lsp-markup strong': { fontWeight: '600' },
  '.cm-lsp-markup em': { fontStyle: 'italic' },
  '.cm-lsp-markup-plain': { whiteSpace: 'pre-wrap' },
});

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

/** The popover component: its chrome, markdown and token theme. */
export function lspPopover(): Extension {
  return [lspPopoverTheme, tokenPalette];
}
