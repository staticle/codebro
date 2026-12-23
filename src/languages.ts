import type { LanguageDef, LanguageId } from './types';

/** The 19 languages shown in the editor dropdown, in the mockup's order. */
export const LANGUAGES: LanguageDef[] = [
  { id: 'cpp', label: 'C++', runtime: 'fast', ext: 'cpp' },
  { id: 'go', label: 'Go', runtime: 'fast', ext: 'go' },
  { id: 'elixir', label: 'Elixir', runtime: 'fast', ext: 'ex' },
  { id: 'java', label: 'Java', runtime: 'fast', ext: 'java' },
  { id: 'kotlin', label: 'Kotlin', runtime: 'fast', ext: 'kt' },
  { id: 'erlang', label: 'Erlang', runtime: 'fast', ext: 'erl' },
  { id: 'python3', label: 'Python3', runtime: 'fast', ext: 'py' },
  { id: 'swift', label: 'Swift', runtime: 'fast', ext: 'swift' },
  { id: 'racket', label: 'Racket', runtime: 'fast', ext: 'rkt' },
  { id: 'python', label: 'Python', runtime: 'fast', ext: 'py' },
  { id: 'rust', label: 'Rust', runtime: 'fast', ext: 'rs' },
  { id: 'javascript', label: 'JavaScript', runtime: 'fast', ext: 'js' },
  { id: 'ruby', label: 'Ruby', runtime: 'fast', ext: 'rb' },
  { id: 'typescript', label: 'TypeScript', runtime: 'fast', ext: 'ts' },
  { id: 'php', label: 'PHP', runtime: 'fast', ext: 'php' },
  { id: 'csharp', label: 'C#', runtime: 'fast', ext: 'cs' },
  { id: 'dart', label: 'Dart', runtime: 'fast', ext: 'dart' },
  { id: 'c', label: 'C', runtime: 'fast', ext: 'c' },
  { id: 'scala', label: 'Scala', runtime: 'fast', ext: 'scala' },
];

export const LANGUAGE_BY_ID: Record<LanguageId, LanguageDef> = Object.fromEntries(
  LANGUAGES.map((l) => [l.id, l]),
) as Record<LanguageId, LanguageDef>;

export function languageLabel(id: LanguageId): string {
  return LANGUAGE_BY_ID[id]?.label ?? id;
}
