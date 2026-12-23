/**
 * Starts the language server registered for a language. Every server runs in a
 * Web Worker: there is no host process and no bridge.
 */
import type { LanguageId } from '../../types';
import type { LanguageClient } from './client';
import { fileUri, sourceFile } from './paths';
import {
  documentFileFor,
  languageIdFor,
  startWorkerLanguageServer,
  WORKER_SERVERS,
} from './worker';

/** What the editor gives a language server session. */
export interface LanguageServerOptions {
  language: LanguageId;
  /** The document's text; it is sent in didOpen. */
  code: string;
  /** Document path; defaults to /work/solution.<ext> (or the server's own). */
  file?: string;
  /** Per-request timeout for the transport. */
  timeoutMs?: number;
  /** Log lines from the server and transport. */
  onLog?(line: string): void;
  /** Called when the server goes away after startup. */
  onClose?(reason: Error): void;
}

/**
 * Starts the server the registry chooses for `language` and opens the
 * document. A language without a worker server fails instead of falling back
 * to anything else.
 */
export async function startLanguageServer(
  options: LanguageServerOptions,
): Promise<LanguageClient> {
  const worker = WORKER_SERVERS[options.language];
  if (!worker) {
    throw new Error(`No language server is available for ${options.language}.`);
  }
  const file =
    options.file ?? documentFileFor(options.language) ?? sourceFile(options.language);
  return startWorkerLanguageServer({
    languageId: languageIdFor(options.language),
    code: options.code,
    documentUri: fileUri(file),
    rootUri: 'file:///work',
    worker,
    timeoutMs: options.timeoutMs,
    onLog: options.onLog,
    onClose: options.onClose,
  });
}
