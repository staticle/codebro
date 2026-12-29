import {
  codeFolding,
  foldEffect,
  foldable,
  foldService,
  foldState,
  syntaxTree,
  unfoldEffect,
} from '@codemirror/language';
import { RangeSet, RangeSetBuilder, type Compartment, type EditorState, type Extension } from '@codemirror/state';
import { GutterMarker, ViewPlugin, gutter, type EditorView, type ViewUpdate } from '@codemirror/view';
import { foldMarker } from './fold-chevron';
import { loadLanguage, loadLanguageSupport } from './language-loaders';
import type { LanguageId } from '../types';

/**
 * Folding for the languages whose tree carries no fold nodes: the legacy
 * mode's own tokenizer decides block boundaries, so braces and keywords
 * inside strings or comments never mark a line. The service reads the
 * syntax tree the stream parser produces and matches terminal names and
 * text per language family.
 */
interface FoldSpec {
  /** Terminal names whose text is considered as a block boundary. */
  names?: readonly string[];
  open?: readonly { word: string; lineStart?: boolean }[];
  close?: readonly string[];
  /** Or count these delimiter characters per line, ignoring masked text. */
  delims?: readonly [string, string];
}

function startsTrimmedLine(state: { doc: { lineAt(pos: number): { from: number; text: string } } }, pos: number): boolean {
  const line = state.doc.lineAt(pos);
  return line.from + (line.text.length - line.text.trimStart().length) === pos;
}

/** Per-line block deltas from the tree's named token leaves. */
function tokenEvents(state: EditorState, spec: FoldSpec, names: Set<string>): { pos: number; delta: number }[] {
  const events: { pos: number; delta: number }[] = [];
  syntaxTree(state).iterate({
    enter: (node) => {
      if (!names.has(node.name)) return;
      const text = state.sliceDoc(node.from, node.to);
      const open = spec.open?.find((o) => o.word === text && (!o.lineStart || startsTrimmedLine(state, node.from)));
      const delta = open ? 1 : spec.close?.includes(text) ? -1 : 0;
      if (delta) events.push({ pos: node.from, delta });
    },
  });
  return events;
}

/** Per-line block deltas counted on the text with string and comment leaves masked out. */
function delimEvents(state: EditorState, delims: readonly [string, string]): { pos: number; delta: number }[] {
  // One masked pass over the text: a brace inside a string or comment never
  // counts, and the mask costs one fill per masked leaf instead of a per-char
  // range search.
  const text = state.doc.toString();
  const mask = new Uint8Array(text.length);
  syntaxTree(state).iterate({
    enter: (node) => {
      if (/comment|string/.test(node.name)) mask.fill(1, node.from, node.to);
    },
  });
  const [openChar, closeChar] = delims;
  const events: { pos: number; delta: number }[] = [];
  let delta = 0;
  let lineFrom = 0;
  for (let pos = 0; pos < text.length; pos++) {
    if (text[pos] === '\n') {
      if (delta) events.push({ pos: lineFrom, delta });
      delta = 0;
      lineFrom = pos + 1;
      continue;
    }
    if (mask[pos]) continue;
    if (text[pos] === openChar) delta++;
    else if (text[pos] === closeChar) delta--;
  }
  if (delta) events.push({ pos: lineFrom, delta });
  return events;
}

/**
 * Fold boundaries for one document version, computed once per syntax tree:
 * the fold gutter queries every visible line against the same tree, and each
 * keystroke re-parses only the edited region, so caching on the tree's
 * identity turns a whole-document walk per visible line into one per version.
 */
const foldEventCache = new WeakMap<object, { pos: number; delta: number }[]>();

function foldEventsFor(state: EditorState, spec: FoldSpec, names: Set<string>): { pos: number; delta: number }[] {
  const tree = syntaxTree(state);
  const cached = foldEventCache.get(tree);
  if (cached) return cached;
  const events = spec.delims ? delimEvents(state, spec.delims) : tokenEvents(state, spec, names);
  foldEventCache.set(tree, events);
  return events;
}

function tokenFold(spec: FoldSpec): Extension {
  const names = new Set(spec.names ?? []);
  return foldService.of((state, lineStart) => {
    const events = foldEventsFor(state, spec, names);
    const queryLine = state.doc.lineAt(lineStart).number;
    const openIdx = events.findIndex((e) => e.delta > 0 && state.doc.lineAt(e.pos).number === queryLine);
    if (openIdx < 0) return null;
    let depth = 1;
    for (let i = openIdx + 1; i < events.length; i++) {
      depth += events[i].delta;
      if (depth === 0) return { from: lineStart, to: state.doc.lineAt(events[i].pos).to };
      if (depth < 0) return null;
    }
    return null;
  });
}

const FOLD_SPECS: Partial<Record<LanguageId, FoldSpec>> = {
  ruby: {
    names: ['keyword'],
    open: [
      { word: 'do' },
      { word: 'begin' },
      { word: 'def', lineStart: true },
      { word: 'class', lineStart: true },
      { word: 'module', lineStart: true },
      { word: 'case', lineStart: true },
      { word: 'if', lineStart: true },
      { word: 'unless', lineStart: true },
      { word: 'while', lineStart: true },
      { word: 'until', lineStart: true },
    ],
    close: ['end'],
  },
  // lezer-elixir ships no fold nodes; its tree still names the block tokens.
  elixir: {
    names: ['keyword', 'do', 'fn', 'end'],
    open: [
      { word: 'do' },
      { word: 'fn' },
      { word: 'defmodule' },
      { word: 'if' },
      { word: 'case' },
      { word: 'cond' },
      { word: 'try' },
      { word: 'receive' },
    ],
    close: ['end'],
  },
  erlang: {
    names: ['keyword'],
    open: ['fun', 'if', 'case', 'begin', 'try', 'receive'].map((word) => ({ word, lineStart: true })),
    close: ['end'],
  },
  swift: { names: ['punctuation', 'meta'], open: [{ word: '{' }], close: ['}'] },
  // These modes do not tokenize delimiters, so they count on text with the
  // string and comment leaves masked out.
  racket: { delims: ['(', ')'] },
  dart: { delims: ['{', '}'] },
};

/**
 * The fold gutter, anchored to the declaration line: some grammars start
 * their fold node at a lone `{` line, which puts the chevron next to a bare
 * brace. The gutter marks the line above instead, and folding from the
 * signature collapses the same block.
 */
class FoldChevron extends GutterMarker {
  constructor(private readonly open: boolean) {
    super();
  }
  eq(other: FoldChevron): boolean {
    return this.open === other.open;
  }
  toDOM(): Node {
    return foldMarker(this.open);
  }
}

const anchoredFoldGutter: Extension = (() => {
  const markers = ViewPlugin.fromClass(
    class {
      markers: ReturnType<RangeSetBuilder<FoldChevron>['finish']>;
      constructor(view: EditorView) {
        this.markers = this.build(view);
      }
      update(update: ViewUpdate): void {
        if (
          update.docChanged ||
          update.viewportChanged ||
          update.startState.field(foldState, false) !== update.state.field(foldState, false) ||
          syntaxTree(update.startState) !== syntaxTree(update.state)
        ) {
          this.markers = this.build(update.view);
        }
      }
      /** The declaration line a fold range should be marked on. */
      anchor(state: EditorState, pos: number): number {
        const line = state.doc.lineAt(pos);
        if (line.text.trim() !== '{' || line.number === 1) return line.from;
        const prev = state.doc.line(line.number - 1);
        return prev.text.trim() ? prev.from : line.from;
      }
      build(view: EditorView) {
        const builder = new RangeSetBuilder<FoldChevron>();
        for (const line of view.viewportLineBlocks) {
          const folded = foldedAt(view.state, line.from, line.to);
          const range = folded ?? foldable(view.state, line.from, line.to);
          if (!range) continue;
          const open = !folded;
          builder.add(this.anchor(view.state, range.from), this.anchor(view.state, range.from), new FoldChevron(open));
        }
        return builder.finish();
      }
    },
  );
  return [
    markers,
    gutter({
      class: 'cm-foldGutter',
      markers: (view) => view.plugin(markers)?.markers ?? RangeSet.empty,
      initialSpacer: () => new FoldChevron(false),
      domEventHandlers: {
        click(view: EditorView, line: { from: number; to: number }) {
          const state = view.state;
          const folded = foldedAt(state, line.from, line.to);
          if (folded) {
            view.dispatch({ effects: unfoldEffect.of(folded) });
            return true;
          }
          let range = foldable(state, line.from, line.to);
          if (!range) {
            const l = state.doc.lineAt(line.from);
            const next = l.number < state.doc.lines ? state.doc.line(l.number + 1) : null;
            if (next && next.text.trim() === '{') range = foldable(state, next.from, next.to);
          }
          if (range) {
            view.dispatch({ effects: foldEffect.of(range) });
            return true;
          }
          return false;
        },
      },
    }),
    codeFolding(),
  ];
})();

/** The folded range covering `from`..`to`, if the block there is folded. */
function foldedAt(state: EditorState, from: number, to: number): { from: number; to: number } | null {
  const set = state.field(foldState, false);
  if (!set || set.size === 0) return null;
  let found: { from: number; to: number } | null = null;
  set.between(from, to, (start, end) => {
    found ??= { from: start, to: end };
  });
  return found;
}

/** True when the language brings its own anchored fold gutter. */
const ANCHORED_FOLD: readonly LanguageId[] = ['csharp'];
export function usesAnchoredFoldGutter(id: LanguageId): boolean {
  return ANCHORED_FOLD.includes(id);
}

/**
 * CodeMirror 6 extensions for one language: its parser, its rich support where
 * the package provides it, and the fold behavior its grammar needs. The grammar
 * chunks load on demand, so a route only downloads the languages it shows.
 */
export async function languageExtensions(id: LanguageId): Promise<Extension[]> {
  const support = await loadLanguageSupport(id);
  if (support) return [support, ...(ANCHORED_FOLD.includes(id) ? [anchoredFoldGutter] : [])];
  const language = await loadLanguage(id);
  if (!language) return [];
  const spec = FOLD_SPECS[id];
  return spec ? [language, tokenFold(spec)] : [language];
}

/**
 * Loads a language's extensions into a live editor's compartment once the
 * grammar chunk arrives. `isCurrent` guards against a late load landing in an
 * editor that was replaced or destroyed while the chunk was in flight.
 */
export function applyLanguageExtensions(
  view: EditorView,
  compartment: Compartment,
  id: LanguageId,
  isCurrent: () => boolean,
): void {
  void languageExtensions(id).then((extensions) => {
    if (isCurrent()) view.dispatch({ effects: compartment.reconfigure(extensions) });
  });
}
