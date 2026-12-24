/**
 * The editor preferences as CodeMirror extensions. One function builds the
 * whole set from the settings object so the live editor and the settings
 * dialog preview share it: a compartment reconfigure applies every change.
 */
import { indentUnit } from '@codemirror/language';
import { EditorView, ViewPlugin, type ViewUpdate } from '@codemirror/view';
import { Prec, type Extension } from '@codemirror/state';
import { EDITOR_FONTS, type EditorSettings } from '../state/editor-settings';

/**
 * Rewrites the line-number gutter with distances from the cursor line, the
 * way editors show relative numbers. The gutter elements line up with the
 * visible line blocks, so the text of each is replaced in place; on teardown
 * the plugin restores the absolute numbers the built-in gutter writes.
 */
const relativeLineNumbers = ViewPlugin.fromClass(
  class {
    constructor(view: EditorView) {
      this.paint(view);
    }
    update(update: ViewUpdate) {
      if (update.docChanged || update.selectionSet || update.viewportChanged || update.geometryChanged) {
        this.paint(update.view);
      }
    }
    destroy() {
      this.paint(this.view, false);
    }
    view!: EditorView;
    paint(view: EditorView, relative = true): void {
      this.view = view;
      const gutter = view.dom.querySelector<HTMLElement>('.cm-gutters .cm-lineNumbers');
      if (!gutter) return;
      const headLine = view.state.doc.lineAt(view.state.selection.main.head).number;
      const blocks = view.viewportLineBlocks;
      // The gutter keeps a hidden spacer as its first child, so block i lives
      // in child i + 1; pairing them without the offset shifts every number.
      for (let i = 0; i < blocks.length; i++) {
        const element = gutter.children[i + 1] as HTMLElement | undefined;
        if (!element) break;
        const number = view.state.doc.lineAt(blocks[i].from).number;
        const text = relative && number !== headLine ? String(Math.abs(number - headLine)) : String(number);
        if (element.textContent !== text) element.textContent = text;
      }
    }
  },
);

export function editorSettingsExtension(settings: EditorSettings): Extension[] {
  return [
    // Highest precedence like the base surface theme: several editors share
    // one style sheet and plain themes interleave by registration, so only
    // precedence guarantees these values beat the base font defaults.
    Prec.highest(
      EditorView.theme({
        '&': { fontSize: `${settings.fontSize}px` },
        '.cm-scroller': {
          fontFamily: EDITOR_FONTS[settings.font],
          fontVariantLigatures: settings.ligatures ? 'common-ligatures' : 'none',
        },
        // CodeMirror blinks the cursor with a CSS animation whose duration is
        // set inline; `!important` is the one thing that beats inline styles.
        ...(settings.disableCursorBlink ? { '.cm-cursor': { animation: 'none !important' } } : {}),
      }),
    ),
    ...(settings.wordWrap ? [EditorView.lineWrapping] : []),
    indentUnit.of(' '.repeat(settings.tabSize)),
    ...(settings.relativeLineNumbers ? [relativeLineNumbers] : []),
  ];
}