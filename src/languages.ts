import type { LanguageDef, LanguageId } from './types';

/** The 19 languages shown in the editor dropdown, in the mockup's order. */
export const LANGUAGES: LanguageDef[] = [
  { id: 'cpp', label: 'C++', ext: 'cpp' },
  { id: 'go', label: 'Go', ext: 'go' },
  { id: 'elixir', label: 'Elixir', ext: 'ex' },
  { id: 'java', label: 'Java', ext: 'java' },
  { id: 'kotlin', label: 'Kotlin', ext: 'kt' },
  { id: 'erlang', label: 'Erlang', ext: 'erl' },
  { id: 'python3', label: 'Python3', ext: 'py' },
  { id: 'swift', label: 'Swift', ext: 'swift' },
  { id: 'racket', label: 'Racket', ext: 'rkt' },
  { id: 'python', label: 'Python', ext: 'py' },
  { id: 'rust', label: 'Rust', ext: 'rs' },
  { id: 'javascript', label: 'JavaScript', ext: 'js' },
  { id: 'ruby', label: 'Ruby', ext: 'rb' },
  { id: 'typescript', label: 'TypeScript', ext: 'ts' },
  { id: 'php', label: 'PHP', ext: 'php' },
  { id: 'csharp', label: 'C#', ext: 'cs' },
  { id: 'dart', label: 'Dart', ext: 'dart' },
  { id: 'c', label: 'C', ext: 'c' },
  { id: 'scala', label: 'Scala', ext: 'scala' },
];

export const LANGUAGE_BY_ID: Record<LanguageId, LanguageDef> = Object.fromEntries(
  LANGUAGES.map((l) => [l.id, l]),
) as Record<LanguageId, LanguageDef>;

export function languageLabel(id: LanguageId): string {
  return LANGUAGE_BY_ID[id]?.label ?? id;
}
