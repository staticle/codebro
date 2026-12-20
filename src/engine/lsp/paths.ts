/**
 * Guest paths and URIs for LSP documents.
 *
 * Kept apart from `vm.ts` so the worker-hosted servers (TypeScript, Python's
 * analyzer) never import the guest kernel bundle just to build a document URI.
 */
import { LANGUAGE_BY_ID } from '../../languages';
import type { LanguageId } from '../../types';

/** The guest source path for a language, e.g. /work/solution.c. */
export function sourceFile(language: LanguageId): string {
  return `/work/solution.${LANGUAGE_BY_ID[language]?.ext ?? 'txt'}`;
}

/** file:// URI for an absolute guest path. */
export function fileUri(path: string): string {
  return `file://${path.split('/').map(encodeURIComponent).join('/')}`;
}
