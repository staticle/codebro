/**
 * CodeMirror 6 integration for an LSP client: published diagnostics as lint
 * underlines, completions, hover tooltips and go-to-definition (F12 or
 * Ctrl/Cmd-click).
 *
 * The factory takes a connected `LanguageClient`; the extension subscribes to its
 * diagnostics and unsubscribes when the extension is reconfigured away or the
 * editor is destroyed.
 */
import type { Completion, CompletionContext, CompletionResult } from '@codemirror/autocomplete';
import { syntaxTree } from '@codemirror/language';
import {
  forceLinting,
  lintKeymap,
  linter,
  type Diagnostic as CmDiagnostic,
} from '@codemirror/lint';
import { EditorState, Facet, StateEffect, StateField, type Extension, type Text } from '@codemirror/state';
import { EditorView, hoverTooltip, keymap, ViewPlugin, type Tooltip } from '@codemirror/view';
import {
  documentationMarkup,
  hoverMarkup,
  type LanguageClient,
} from '../engine/lsp/client';
import type { CompletionItem, Diagnostic, Location, Position } from '../engine/lsp/protocol';
import { CompletionItemKind, DiagnosticSeverity } from '../engine/lsp/protocol';
import { renderLspPopover } from './lsp-popover';
import { renderMarkup } from './markup';

/* ------------------------------- positions -------------------------------- */

/** CodeMirror offset → LSP position (0-based line, UTF-16 character). */
function lspPositionAt(doc: Text, offset: number): Position {
  const clamped = Math.max(0, Math.min(offset, doc.length));
  const line = doc.lineAt(clamped);
  return { line: line.number - 1, character: clamped - line.from };
}

/** LSP position → CodeMirror offset, clamped to the document. */
function lspOffsetAt(doc: Text, position: Position): number {
  if (position.line < 0) return 0;
  if (position.line >= doc.lines) return doc.length;
  const line = doc.line(position.line + 1);
  return Math.min(line.from + Math.max(0, position.character), line.to);
}

/**
 * The document the language server sees.
 *
 * The server receives the whole editor document — generated imports and driver
 * included — so its positions are editor positions and need no translation.
 */
function userText(state: EditorState): { from: number; text: Text } {
  return { from: 0, text: state.doc };
}

/** The server sees every line, generated driver code included. */
function inUserText(_state: EditorState, _offset: number): boolean {
  return true;
}

/** A server position (user-code coordinates) as an editor offset. */
function editorOffsetAt(state: EditorState, position: Position): number {
  const { from, text } = userText(state);
  return from + lspOffsetAt(text, position);
}

/** An editor offset as a server position (user-code coordinates). */
function serverPositionAt(state: EditorState, offset: number): Position {
  const { from, text } = userText(state);
  return lspPositionAt(text, offset - from);
}

/* ------------------------------ diagnostics ------------------------------- */

function severityOf(severity: DiagnosticSeverity | undefined): CmDiagnostic['severity'] {
  switch (severity) {
    case DiagnosticSeverity.Error:
      return 'error';
    case DiagnosticSeverity.Warning:
      return 'warning';
    case DiagnosticSeverity.Information:
      return 'info';
    case DiagnosticSeverity.Hint:
      return 'hint';
    default:
      return 'info';
  }
}

function toCmDiagnostic(state: EditorState, diagnostic: Diagnostic): CmDiagnostic {
  const from = editorOffsetAt(state, diagnostic.range.start);
  const to = Math.max(from, editorOffsetAt(state, diagnostic.range.end));
  const href = diagnostic.codeDescription?.href;
  return {
    from,
    to,
    severity: severityOf(diagnostic.severity),
    // The server already names the language in the editor; the tooltip shows
    // the message alone (syntax errors keep their own `syntax` source).
    message: diagnostic.message,
    actions: href
      ? [
          {
            name: diagnostic.code === undefined ? 'docs' : String(diagnostic.code),
            apply: () => window.open(href, '_blank', 'noopener,noreferrer'),
          },
        ]
      : undefined,
  };
}

/* ------------------------------- syntax ---------------------------------- */

/** Server diagnostics, mapped through edits until the next publish. */
const setServerDiagnostics = StateEffect.define<readonly CmDiagnostic[]>();

const serverDiagnostics = StateField.define<readonly CmDiagnostic[]>({
  create: () => [],
  update(value, transaction) {
    const mapped = value.map((diagnostic) => ({
      ...diagnostic,
      from: transaction.changes.mapPos(diagnostic.from, -1),
      to: transaction.changes.mapPos(diagnostic.to, 1),
    }));
    for (const effect of transaction.effects) {
      if (effect.is(setServerDiagnostics)) return effect.value;
    }
    return mapped;
  },
});

/** Clears the server's diagnostics, e.g. when its client detaches. */
export function clearServerDiagnostics(): StateEffect<readonly CmDiagnostic[]> {
  return setServerDiagnostics.of([]);
}



/**
 * Syntax errors from the editor's own parser. They appear as soon as the
 * document is parsed (~250ms after a keystroke), long before a language
 * server is online.
 */
function syntaxDiagnostics(state: EditorState): CmDiagnostic[] {
  const diagnostics: CmDiagnostic[] = [];
  let lastTo = 0;
  syntaxTree(state).iterate({
    enter(node) {
      // Nested error nodes are part of the outer one.
      if (!node.type.isError || node.from < lastTo) return;
      const to = Math.min(Math.max(node.to, node.from + 1), state.doc.length);
      const from = Math.min(node.from, Math.max(0, to - 1));
      diagnostics.push({
        from,
        to,
        severity: 'error',
        message: 'Syntax error',
        source: 'syntax',
      });
      lastTo = to;
    },
  });
  return diagnostics;
}

/**
 * Whether a language server is attached to the editor. `lspExtension` turns it
 * on through the editor's compartment, and detaching turns it off again.
 */
const serverAttached = Facet.define<boolean, boolean>({
  combine: (values) => values.some(Boolean),
});

/**
 * Diagnostics to show: the editor parser's syntax errors until a server is
 * attached, the server's alone after that.
 *
 * Running both at once shows the same problem twice with different ranges and
 * wording (the parser's bare "Syntax error" next to the server's full parse
 * error), so the parser only fills in while the server is booting or
 * unavailable.
 */
function mergedDiagnostics(state: EditorState): CmDiagnostic[] {
  if (state.facet(serverAttached)) return [...state.field(serverDiagnostics)];
  return syntaxDiagnostics(state);
}

/**
 * Hides @codemirror/lint's own hover tooltip.
 *
 * Its tooltip is anchored at the start of the diagnostic's range and stays
 * there while the pointer moves anywhere inside it, so a multi-line error
 * shows its message at the first line even when the pointer is on another
 * one. The filter's type says it returns the diagnostics to show; returning
 * nothing is the only way to suppress the tooltip, and `diagnosticHover`
 * below replaces it, anchored at the pointer.
 */
const noLintTooltip = (() => undefined) as unknown as (
  diagnostics: readonly CmDiagnostic[],
  state: EditorState,
) => CmDiagnostic[];

const syntaxLinter = linter((view) => mergedDiagnostics(view.state), {
  delay: 250,
  // A server publish updates the field without changing the document; make
  // the lint plugin schedule a run for that transaction. `forceLinting` right
  // after the dispatch then runs it immediately.
  needsRefresh: (update) =>
    update.transactions.some((transaction) =>
      transaction.effects.some((effect) => effect.is(setServerDiagnostics)),
    ),
  tooltipFilter: noLintTooltip,
});

/**
 * The diagnostic tooltip, anchored where the pointer is.
 *
 * The list keeps @codemirror/lint's markup (`cm-tooltip-lint`,
 * `cm-diagnostic-*`), so the theme and the action buttons keep working; only
 * the anchor changes. It spans the hovered line, so moving along the line
 * keeps the tooltip and leaving it requests a fresh one at the new position.
 */
function diagnosticHover(): Extension {
  return hoverTooltip((view, pos) => {
    const line = view.state.doc.lineAt(pos);
    const found = mergedDiagnostics(view.state).filter(
      (diagnostic) => pos >= diagnostic.from && pos <= diagnostic.to,
    );
    if (found.length === 0) return null;
    return {
      pos,
      end: line.to,
      above: true,
      create: () => ({ dom: diagnosticList(view, found) }),
    };
  }, {
    // Like @codemirror/lint's tooltip: an edit or a fresh publish makes the
    // open list stale, so it closes instead of showing outdated messages.
    hideOn: (transaction) =>
      transaction.docChanged ||
      transaction.effects.some((effect) => effect.is(setServerDiagnostics)),
  });
}

/** The lint tooltip's list markup for `diagnostics`, with its action buttons. */
function diagnosticList(
  view: EditorView,
  diagnostics: readonly CmDiagnostic[],
): HTMLElement {
  const list = document.createElement('ul');
  list.className = 'cm-tooltip-lint';
  for (const diagnostic of diagnostics) {
    const item = document.createElement('li');
    item.className = `cm-diagnostic cm-diagnostic-${diagnostic.severity}`;
    const text = document.createElement('span');
    text.className = 'cm-diagnosticText';
    text.textContent = diagnostic.message;
    item.append(text);
    for (const action of diagnostic.actions ?? []) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'cm-diagnosticAction';
      button.textContent = action.name;
      button.addEventListener('click', () => action.apply(view, diagnostic.from, diagnostic.to));
      item.append(button);
    }
    if (diagnostic.source) {
      const source = document.createElement('div');
      source.className = 'cm-diagnosticSource';
      source.textContent = diagnostic.source;
      item.append(source);
    }
    list.append(item);
  }
  return list;
}

/**
 * Instant syntax diagnostics, independent of any language server. Install it
 * with the editor; `lspExtension` marks its server as attached, which hides
 * the parser's diagnostics (the server reports the document itself).
 */
export function syntaxLinting(): Extension {
  return [serverDiagnostics, syntaxLinter, diagnosticHover()];
}

/**
 * Pushes publishDiagnostics into the lint state. The linter re-runs on the
 * dispatch, so a server diagnostic never waits for an edit.
 */
const diagnosticsWatcher = (client: LanguageClient): Extension =>
  ViewPlugin.define((view) => {
    let alive = true;
    const push = (diagnostics: readonly Diagnostic[]): void => {
      if (!alive) return;
      const mapped = diagnostics.map((diagnostic) => toCmDiagnostic(view.state, diagnostic));
      view.dispatch({ effects: setServerDiagnostics.of(mapped) });
      forceLinting(view);
    };
    const unsubscribe = client.onDiagnostics((params) => {
      if (params.uri !== client.documentUri()) return;
      push(params.diagnostics);
    });
    const current = client.diagnostics();
    if (current.length > 0) queueMicrotask(() => push(current));
    return {
      destroy(): void {
        alive = false;
        unsubscribe();
      },
    };
  });

/* ------------------------------- completion ------------------------------- */

function completionType(kind: CompletionItem['kind']): string | undefined {
  switch (kind) {
    case CompletionItemKind.Method:
    case CompletionItemKind.Function:
      return 'function';
    case CompletionItemKind.Field:
    case CompletionItemKind.Property:
      return 'property';
    case CompletionItemKind.Variable:
      return 'variable';
    case CompletionItemKind.Class:
    case CompletionItemKind.Struct:
      return 'class';
    case CompletionItemKind.Keyword:
      return 'keyword';
    case CompletionItemKind.Module:
      return 'namespace';
    default:
      return undefined;
  }
}

function toCompletion(client: LanguageClient, item: CompletionItem): Completion {
  const documentation = documentationMarkup(item.documentation);
  const labelDetail = item.labelDetails?.detail;
  const description = item.labelDetails?.description;
  const detail = [item.detail, labelDetail, description].filter(Boolean).join(' · ');
  return {
    label: item.label,
    type: completionType(item.kind),
    detail: detail || undefined,
    // Servers such as tsserver send the JSDoc/signature only when the item is
    // resolved; CodeMirror calls `info` lazily for the selected option.
    info: documentation
      ? () => renderMarkup(documentation.value, documentation.kind)
      : client.supportsCompletionResolve()
        ? async () => {
            try {
              const resolved = await client.resolveCompletion(item);
              const markup = documentationMarkup(resolved.documentation);
              const text = markup?.value ?? resolved.detail ?? '';
              if (!text) return null;
              return renderMarkup(text, markup?.kind ?? 'plaintext');
            } catch {
              return null;
            }
          }
        : undefined,
    apply: item.textEdit?.newText ?? item.insertText ?? item.label,
  };
}

/** A completion source registered through `languageData`, so the editor's own autocompletion keeps working. */
function completionSource(client: LanguageClient) {
  // A newer keystroke makes the previous request stale; cancel it so a
  // server stops working on a list nobody will see.
  let pending: AbortController | null = null;
  return async (context: CompletionContext): Promise<CompletionResult | null> => {
    if (!inUserText(context.state, context.pos)) return null;
    const word = context.matchBefore(/[\w$]*/);
    const line = context.state.doc.lineAt(context.pos);
    const prefix = line.text.slice(0, context.pos - line.from);
    const memberAccess = /[.:>]\s*$/.test(prefix);
    if (!context.explicit && (!word || word.from === word.to) && !memberAccess) return null;
    pending?.abort();
    const controller = new AbortController();
    pending = controller;
    let items: CompletionItem[];
    try {
      items = await client.completion(
        serverPositionAt(context.state, context.pos),
        controller.signal,
        context.explicit,
      );
    } catch {
      return null;
    } finally {
      if (pending === controller) pending = null;
    }
    if (items.length === 0) return null;
    return {
      from: word ? word.from : context.pos,
      options: items.map((item) => toCompletion(client, item)),
      validFor: /^[\w$]*$/,
    };
  };
}

/* --------------------------------- hover ---------------------------------- */

/**
 * The hover popover carries the server's type/signature markup only. The
 * diagnostics above it are the lint tooltip's own: rendering them here too
 * would show the same error twice in one tooltip.
 */
function hoverTooltipFor(client: LanguageClient): Extension {
  // Moving the pointer makes the previous hover stale; cancel it.
  let pending: AbortController | null = null;
  return hoverTooltip(
    async (view, pos): Promise<Tooltip | null> => {
      if (!inUserText(view.state, pos)) return null;
      pending?.abort();
      const controller = new AbortController();
      pending = controller;
      const hover = await client
        .hover(serverPositionAt(view.state, pos), controller.signal)
        .catch(() => null);
      if (pending === controller) pending = null;
      const markup = hoverMarkup(hover);
      if (!markup.value.trim()) return null;
      const range = hover?.range;
      // Anchor where the pointer is: the range keeps the tooltip open while
      // moving over the symbol, but anchoring at its start would leave the
      // popup behind on a long, multi-line range.
      const end = range ? editorOffsetAt(view.state, range.end) : undefined;
      return {
        pos,
        end: end === undefined ? undefined : Math.max(pos, end),
        // Monaco hovers are plain floating widgets without a pointer arrow.
        arrow: false,
        create: () => {
          const dom = renderLspPopover();
          dom.append(renderMarkup(markup.value, markup.kind));
          return { dom };
        },
      };
    },
    { hoverTime: 350 },
  );
}

/* -------------------------------- definition ------------------------------- */

/** Selects a definition target in the open document and scrolls it into view. */
function jumpTo(view: EditorView, location: Location): boolean {
  const from = editorOffsetAt(view.state, location.range.start);
  const to = editorOffsetAt(view.state, location.range.end);
  view.dispatch({
    selection: { anchor: from, head: Math.max(from, to) },
    effects: EditorView.scrollIntoView(from, { y: 'center' }),
    userEvent: 'select.definition',
  });
  view.focus();
  return true;
}

/**
 * Asks the server for the definition at `pos` and jumps to it. The workspace
 * is the single open buffer, so a target in another URI is not navigable here.
 */
async function goToDefinition(client: LanguageClient, view: EditorView, pos: number): Promise<boolean> {
  if (!inUserText(view.state, pos)) return false;
  let locations: Location[];
  try {
    locations = await client.definition(serverPositionAt(view.state, pos));
  } catch {
    return false;
  }
  const target = locations.find((location) => location.uri === client.documentUri());
  return target ? jumpTo(view, target) : false;
}

/** Ctrl/Cmd-click on a symbol goes to its definition, like an IDE. */
function definitionClick(client: LanguageClient): Extension {
  return EditorView.domEventHandlers({
    mousedown(event, view) {
      if (event.button !== 0 || !(event.ctrlKey || event.metaKey)) return false;
      const pos = view.posAtCoords({ x: event.clientX, y: event.clientY });
      if (pos === null) return false;
      event.preventDefault();
      void goToDefinition(client, view, pos);
      return true;
    },
  });
}

/** F12 goes to the definition of the symbol at the cursor. */
function definitionKeymap(client: LanguageClient): Extension {
  return keymap.of([
    {
      key: 'F12',
      run: (view) => {
        void goToDefinition(client, view, view.state.selection.main.head);
        return true;
      },
    },
  ]);
}

/* -------------------------------- factory --------------------------------- */

/** Diagnostics, completion, hover and definition for a connected LSP client. */
export function lspExtension(client: LanguageClient): Extension {
  // The autocompletion plugin matches sources by identity across
  // transactions, so the source must be one stable function, not a fresh
  // closure per language-data lookup.
  const completion = completionSource(client);
  return [
    serverAttached.of(true),
    diagnosticsWatcher(client),
    // The watcher updates the field from `syntaxLinting()`; that extension is
    // installed with the editor so syntax errors show before a server exists.
    // lintKeymap keeps F8/Shift-F8 and the diagnostic panel. No lintGutter:
    // the gutters stay line numbers, folds and breakpoints.
    keymap.of(lintKeymap),
    EditorState.languageData.of(() => [{ autocomplete: completion }]),
    hoverTooltipFor(client),
    definitionClick(client),
    definitionKeymap(client),
    // The popover styles ship with the editor itself (`createEditor`); adding
    // them here again would register the same facet values twice.
  ];
}
