/**
 * Starts the language server registered for a language, wherever it runs.
 *
 * Most servers are in-guest processes (`vm.ts`); the TypeScript/JavaScript
 * service runs in a Web Worker at native browser speed and needs no guest at
 * all. A worker that fails to start falls back to the in-guest server, so a
 * browser without module workers still gets diagnostics.
 */
import { LSP_SERVERS } from '../vm/lsp';
import { errorMessage } from '../vm/util';
import type { LanguageClient } from './client';
import { fileUri, sourceFile } from './paths';
import { startPythonLanguageServer } from './python';
import type { VmLanguageServerOptions } from './vm';
import { releaseWorkerServers, startWorkerLanguageServer, workerFor } from './worker';

/** Starts the server the registry chooses for `language` and opens the document. */
export async function startLanguageServer(
  options: VmLanguageServerOptions,
): Promise<LanguageClient> {
  const spec = LSP_SERVERS[options.language];
  if (spec?.runtime === 'worker') {
    const file = options.file ?? spec.file ?? sourceFile(options.language);
    try {
      return await startWorkerLanguageServer({
        languageId: spec.languageId,
        code: options.code,
        documentUri: fileUri(file),
        rootUri: 'file:///work',
        worker: workerFor(spec.languageId),
        timeoutMs: options.timeoutMs,
        onLog: options.onLog,
        onClose: options.onClose,
      });
    } catch (error) {
      options.onLog?.(
        `[lsp] the worker server failed, using the guest: ${errorMessage(error)}`,
      );
      // A worker-only language has no in-guest server: report the real failure
      // instead of trying to boot a guest that has nothing to run.
      if (!spec.command) throw error;
    }
  }
  // Python: the worker analyzer answers immediately; pylsp starts lazily for
  // the features it cannot provide. `python3` is a separate editor language
  // that shares the same spec.
  if (spec?.languageId === 'python') {
    releaseWorkerServers();
    try {
      return await startPythonLanguageServer(options);
    } catch (error) {
      options.onLog?.(
        `[lsp] the Python worker failed, using the guest: ${errorMessage(error)}`,
      );
    }
  }
  // Leaving the worker-hosted languages: free the pooled worker's heap before
  // the guest (2 GiB) boots, instead of holding both.
  releaseWorkerServers();
  // Only the guest path imports the kernel bundle; the worker-hosted servers
  // above never load it.
  const { startVmLanguageServer } = await import('./vm');
  return startVmLanguageServer(options);
}
