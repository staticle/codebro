/**
 * Code editor preferences, persisted like the rest of the app state and
 * edited from the settings dialog in the code panel. The editor reads them
 * through `editorSettingsExtension`, which reconfigures a compartment, so a
 * change applies to live editors without recreating them.
 */
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type EditorFontId = 'default' | 'fira' | 'ubuntu' | 'cascadia';

export interface EditorSettings {
  font: EditorFontId;
  fontSize: number;
  tabSize: number;
  wordWrap: boolean;
  ligatures: boolean;
  relativeLineNumbers: boolean;
  disableCursorBlink: boolean;
}

interface EditorSettingsState extends EditorSettings {
  set(patch: Partial<EditorSettings>): void;
}

export const EDITOR_FONTS: Record<EditorFontId, string> = {
  default: '"Cascadia Code", "JetBrains Mono", "Fira Code", "SF Mono", Menlo, Consolas, monospace',
  fira: '"Fira Code", "Cascadia Code", "JetBrains Mono", Menlo, Consolas, monospace',
  ubuntu: '"Ubuntu Mono", Menlo, Consolas, monospace',
  cascadia: '"Cascadia Code", "JetBrains Mono", Menlo, Consolas, monospace',
};

export const useEditorSettings = create<EditorSettingsState>()(
  persist(
    (set) => ({
      font: 'default',
      fontSize: 13,
      tabSize: 4,
      wordWrap: false,
      ligatures: false,
      relativeLineNumbers: false,
      disableCursorBlink: false,
      set: (patch) => set(patch),
    }),
    { name: 'codebro-editor-settings' },
  ),
);