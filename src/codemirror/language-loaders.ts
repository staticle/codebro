/**
 * Per-language CodeMirror loaders.
 *
 * Each grammar package lives behind its own dynamic import, so route bundles
 * only download the languages they use and an unused language is never in the
 * editor chunk. The loaded parser is cached per language id and shared by the
 * editor and popover fence highlighting.
 */
import { LRLanguage, StreamLanguage, type Language } from '@codemirror/language';
import type { Extension } from '@codemirror/state';
import type { LanguageId } from '../types';

const LANGUAGE_LOADERS: Record<LanguageId, () => Promise<Language>> = {
  javascript: async () => (await import('@codemirror/lang-javascript')).javascriptLanguage,
  typescript: async () => (await import('@codemirror/lang-javascript')).typescriptLanguage,
  python: async () => (await import('@codemirror/lang-python')).pythonLanguage,
  python3: async () => (await import('@codemirror/lang-python')).pythonLanguage,
  java: async () => (await import('@codemirror/lang-java')).javaLanguage,
  c: async () => (await import('@codemirror/lang-cpp')).cppLanguage,
  cpp: async () => (await import('@codemirror/lang-cpp')).cppLanguage,
  go: async () => (await import('@codemirror/lang-go')).goLanguage,
  rust: async () => (await import('@codemirror/lang-rust')).rustLanguage,
  php: async () => (await import('@codemirror/lang-php')).phpLanguage,
  ruby: async () => StreamLanguage.define((await import('@codemirror/legacy-modes/mode/ruby')).ruby),
  elixir: async () => LRLanguage.define({ parser: (await import('lezer-elixir')).parser }),
  csharp: async () => (await import('@exercism/codemirror-lang-csharp')).csharpLanguage,
  kotlin: async () => (await import('@fazelstudio/codemirror-lang-kotlin')).kotlinLanguage,
  scala: async () => (await import('@fazelstudio/codemirror-lang-scala')).scalaLanguage,
  dart: async () => StreamLanguage.define((await import('@codemirror/legacy-modes/mode/clike')).dart),
  swift: async () => StreamLanguage.define((await import('@codemirror/legacy-modes/mode/swift')).swift),
  erlang: async () => StreamLanguage.define((await import('@codemirror/legacy-modes/mode/erlang')).erlang),
  racket: async () => StreamLanguage.define((await import('@codemirror/legacy-modes/mode/scheme')).scheme),
};

/** Rich language support (completion, snippets) where the package provides it. */
const SUPPORT_LOADERS: Partial<Record<LanguageId, () => Promise<Extension>>> = {
  javascript: async () => (await import('@codemirror/lang-javascript')).javascript(),
  typescript: async () => (await import('@codemirror/lang-javascript')).javascript({ typescript: true }),
  python: async () => (await import('@codemirror/lang-python')).python(),
  python3: async () => (await import('@codemirror/lang-python')).python(),
  java: async () => (await import('@codemirror/lang-java')).java(),
  c: async () => (await import('@codemirror/lang-cpp')).cpp(),
  cpp: async () => (await import('@codemirror/lang-cpp')).cpp(),
  go: async () => (await import('@codemirror/lang-go')).go(),
  rust: async () => (await import('@codemirror/lang-rust')).rust(),
  php: async () => (await import('@codemirror/lang-php')).php(),
  csharp: async () => (await import('@exercism/codemirror-lang-csharp')).csharp(),
  kotlin: async () => (await import('@fazelstudio/codemirror-lang-kotlin')).kotlin(),
  scala: async () => (await import('@fazelstudio/codemirror-lang-scala')).scala(),
};

const LOADED = new Map<LanguageId, Promise<Language | null>>();

/** The cached parser for a language, or null for an unsupported runtime string. */
export function loadLanguage(id: LanguageId): Promise<Language | null> {
  const existing = LOADED.get(id);
  if (existing) return existing;
  const loader = LANGUAGE_LOADERS[id];
  if (!loader) return Promise.resolve(null);
  const loading = loader().catch((error: unknown) => {
    // Let a failed chunk load retry instead of caching the rejection.
    LOADED.delete(id);
    throw error;
  });
  LOADED.set(id, loading);
  return loading;
}

/** The language's rich support extension, or null for modes without one. */
export async function loadLanguageSupport(id: LanguageId): Promise<Extension | null> {
  const loader = SUPPORT_LOADERS[id];
  return loader ? loader() : null;
}
