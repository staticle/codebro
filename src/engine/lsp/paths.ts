/**
 * Paths and URIs for LSP documents.
 */
import { LANGUAGE_BY_ID } from '../../languages';
import type { LanguageId } from '../../types';

/** The source path for a language, e.g. /work/solution.c. */
export function sourceFile(language: LanguageId): string {
  return `/work/solution.${LANGUAGE_BY_ID[language]?.ext ?? 'txt'}`;
}

/** file:// URI for an absolute path. */
export function fileUri(path: string): string {
  return `file://${path.split('/').map(encodeURIComponent).join('/')}`;
}
