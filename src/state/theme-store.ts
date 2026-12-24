/**
 * The UI color mode: persisted like the rest of the app state, toggled from
 * the top bar. The mode drives `makeTheme(mode)` and the `data-theme`
 * attribute that resolves every surface variable.
 */
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ThemeMode } from '../theme';

interface ThemeState {
  mode: ThemeMode;
  toggle(): void;
  setMode(mode: ThemeMode): void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      mode: 'light',
      toggle: () => set((state) => ({ mode: state.mode === 'light' ? 'dark' : 'light' })),
      setMode: (mode) => set({ mode }),
    }),
    { name: 'codebro-theme' },
  ),
);