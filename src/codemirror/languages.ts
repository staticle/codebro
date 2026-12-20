import { StreamLanguage, type Language } from '@codemirror/language';
import type { Extension } from '@codemirror/state';
import { cpp, cppLanguage } from '@codemirror/lang-cpp';
import { go, goLanguage } from '@codemirror/lang-go';
import { java, javaLanguage } from '@codemirror/lang-java';
import { javascript, javascriptLanguage, typescriptLanguage } from '@codemirror/lang-javascript';
import { php, phpLanguage } from '@codemirror/lang-php';
import { python, pythonLanguage } from '@codemirror/lang-python';
import { rust, rustLanguage } from '@codemirror/lang-rust';
import { csharp, dart, kotlin, scala } from '@codemirror/legacy-modes/mode/clike';
import { erlang } from '@codemirror/legacy-modes/mode/erlang';
import { ruby } from '@codemirror/legacy-modes/mode/ruby';
import { scheme } from '@codemirror/legacy-modes/mode/scheme';
import { swift } from '@codemirror/legacy-modes/mode/swift';
import type { LanguageId } from '../types';

/**
 * The parser behind each language, reused by the editor and by popover syntax
 * highlighting (`markup.ts`). Legacy modes are StreamLanguages.
 */
const LANGUAGE_OBJECTS: Partial<Record<LanguageId, Language>> = {
  javascript: javascriptLanguage,
  typescript: typescriptLanguage,
  python: pythonLanguage,
  python3: pythonLanguage,
  java: javaLanguage,
  c: cppLanguage,
  cpp: cppLanguage,
  go: goLanguage,
  rust: rustLanguage,
  php: phpLanguage,
  ruby: StreamLanguage.define(ruby),
  elixir: StreamLanguage.define(ruby),
  csharp: StreamLanguage.define(csharp),
  kotlin: StreamLanguage.define(kotlin),
  scala: StreamLanguage.define(scala),
  dart: StreamLanguage.define(dart),
  swift: StreamLanguage.define(swift),
  erlang: StreamLanguage.define(erlang),
  racket: StreamLanguage.define(scheme),
};

/** The parser for a language, or null when codebro has no mode for it. */
export function languageFor(id: LanguageId): Language | null {
  return LANGUAGE_OBJECTS[id] ?? null;
}

/** Rich language support (completion, snippets) where the package provides it. */
const LANGUAGE_SUPPORT: Partial<Record<LanguageId, () => Extension>> = {
  javascript: () => javascript(),
  typescript: () => javascript({ typescript: true }),
  python: () => python(),
  python3: () => python(),
  java: () => java(),
  c: () => cpp(),
  cpp: () => cpp(),
  go: () => go(),
  rust: () => rust(),
  php: () => php(),
};

/** CodeMirror 6 extensions for each supported language. */
export function languageExtensions(id: LanguageId): Extension[] {
  const support = LANGUAGE_SUPPORT[id];
  if (support) return [support()];
  const language = languageFor(id);
  return language ? [language] : [];
}
