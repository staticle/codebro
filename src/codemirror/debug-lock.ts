/**
 * Read-only lock for the editor document while a debug session owns it.
 *
 * The debugger runs exactly the document the editor shows, so an edit during
 * a session would desync breakpoints, the execution line and the language
 * server. A state field drives the editor facets, so toggling the lock is one
 * effect dispatch - no extension reconfiguration and no editor recreation.
 */
import { EditorState, StateEffect, StateField, type Extension } from '@codemirror/state';
import { EditorView } from '@codemirror/view';

/** Sets whether the document is locked. */
export const setDebugLocked = StateEffect.define<boolean>();

const debugLockedField = StateField.define<boolean>({
  create: () => false,
  update: (locked, transaction) => {
    for (const effect of transaction.effects) {
      if (effect.is(setDebugLocked)) locked = effect.value;
    }
    return locked;
  },
});

/** Locks the document text while the field says a session owns the editor. */
export function debugLock(): Extension {
  return [
    debugLockedField,
    EditorView.editable.compute([debugLockedField], (state) => !state.field(debugLockedField)),
    EditorState.readOnly.compute([debugLockedField], (state) => state.field(debugLockedField)),
  ];
}
