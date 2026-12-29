/**
 * Monaco-style LSP markup renderer for CodeMirror 6 tooltips.
 *
 * The hover chrome and token palette live in `lsp-theme.ts` / `tokens.ts`;
 * this module renders the body shared by hover tooltips, completion item info
 * and the diagnostics block. Fenced code is highlighted with the same
 * CodeMirror parser the editor uses, loaded on demand so unused grammars stay
 * out of the editor chunk.
 */
import { highlightTree } from '@lezer/highlight';
import type { LanguageId } from '../types';
import { loadLanguage } from './language-loaders';
import { tokenHighlightStyle } from './tokens';

export type MarkupKind = 'markdown' | 'plaintext';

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

/** Shows plaintext immediately, then swaps in highlighted spans as the parser arrives. */
function highlight(target: HTMLElement, code: string, alias: string): void {
  target.textContent = code;
  const id = FENCES[alias.toLowerCase()];
  if (!id) return;
  void loadLanguage(id)
    .then((language) => {
      if (!language) return;
      const tree = language.parser.parse(code);
      const fragment = document.createDocumentFragment();
      let pos = 0;
      highlightTree(tree, tokenHighlightStyle, (from, to, classes) => {
        if (from > pos) fragment.append(code.slice(pos, from));
        const span = document.createElement('span');
        span.className = classes;
        span.textContent = code.slice(from, to);
        fragment.append(span);
        pos = to;
      });
      if (pos < code.length) fragment.append(code.slice(pos));
      target.replaceChildren(fragment);
    })
    .catch(() => {
      // A parser must never break the popover; keep the plain fence.
      target.textContent = code;
    });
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
