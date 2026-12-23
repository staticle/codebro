/**
 * LSP over a language server running inside the unkernel guest.
 *
 * The server (clangd, ...) is spawned with `vm.spawn` and speaks the standard
 * Language Server Protocol over its stdin/stdout with Content-Length framing.
 * Everything runs in the guest: the page writes the source to /work, runs the
 * registry's prepare step and exchanges LSP messages. Nothing is bridged to a
 * host process.
 */
import type { Subprocess } from 'unkernel/web';
import type { LanguageId } from '../../types';
import {
  getGuest,
  type VmGuest,
} from '../vm/kernel';
import { LSP_SERVERS, type GuestCommand, type LspServerSpec } from '../vm/lsp';
import { lineSplitter } from '../vm/util';
import { LspClient } from './client';
import { fileUri, sourceFile } from './paths';
import { JsonRpcTransport, type ByteChannel } from './transport';

/**
 * The first initialize can wait on a compile or an index build in the emulated
 * guest: the javac-based Java server scans the JDK for ~20 seconds before it
 * answers. Interactive requests on a live server answer long before this, and
 * a hung request only delays a tooltip, so one generous per-request timeout
 * covers both.
 */
const DEFAULT_TIMEOUT_MS = 300_000;
/** Full-document sync on an emulated CPU is costly; coalesce while typing. */
const CHANGE_DELAY_MS = 150;

export interface VmLanguageServerOptions {
  language: LanguageId;
  /** The document's text; it is written to /work and sent in didOpen. */
  code: string;
  /** Guest path of the source; defaults to /work/solution.<ext>. */
  file?: string;
  /** Per-request timeout for the transport; defaults to 300s. */
  timeoutMs?: number;
  /** Log lines: prepare commands, stderr and server messages. */
  onLog?(line: string): void;
  /** Called when the server or the guest goes away after startup. */
  onClose?(reason: Error): void;
}

/** The directory containing `path`, defaulting to /work. */
function directoryPath(path: string): string {
  const slash = path.lastIndexOf('/');
  return slash > 0 ? path.slice(0, slash) : '/work';
}

/**
 * The server is baked into the fat VM image at build time; nothing is
 * installed at runtime. A missing command means the image predates the
 * server's packages, so say how to rebuild it instead of failing at spawn.
 * The check is cached per page: the image cannot change under a live guest,
 * and every server start would otherwise pay an extra exec round trip.
 */
const verifiedServers = new Set<string>();

async function requireServer(guest: VmGuest, spec: LspServerSpec, command: string): Promise<void> {
  if (verifiedServers.has(command)) return;
  const check = await guest.vm.exec('sh', ['-c', `command -v ${JSON.stringify(command)}`]);
  if (check.exitCode === 0) {
    verifiedServers.add(command);
    return;
  }
  const packages = spec.packages.length ? spec.packages.join(' ') : 'its packages';
  throw new Error(
    `${command} is not in the VM image. Fetch ${packages} into the apt mirror ` +
      `(\`npm run fetch:apt -- ${packages}\`) and rebuild the image with \`npm run build:vm\`.`,
  );
}

/**
 * Starts the language server registered for `language` in the guest, performs
 * the initialize handshake and opens the document. Disposing the returned
 * client shuts the server down and ends the guest process.
 */
export async function startVmLanguageServer(
  options: VmLanguageServerOptions,
): Promise<LspClient> {
  const spec = LSP_SERVERS[options.language];
  // A worker-only language has no in-guest server to fall back to.
  if (!spec?.command) {
    throw new Error(`No in-VM language server is configured for ${options.language}.`);
  }
  const command = spec.command;
  const file = options.file ?? spec.file ?? sourceFile(options.language);
  const log = (line: string): void => options.onLog?.(line);

  log(`[lsp] using ${command}`);
  const guest = await getGuest();
  await requireServer(guest, spec, command);
  // The source and every prepare file are written by guest commands, so the
  // guest's 9p attribute cache cannot hand the server a stale copy; there is
  // no mount-cache wait before the spawn.
  await writeSource(guest, file, options.code);
  await runPrepare(guest, spec, file, options.code, log);

  const root = spec.root ?? directoryPath(file);
  const args = typeof spec.args === 'function' ? spec.args(file) : spec.args;
  const proc = await guest.vm.spawn(command, args, {
    pty: false,
    cwd: '/work',
    env: spec.env,
  });

  const writer = proc.stdin.getWriter();
  const channel: ByteChannel = {
    write: (data) => writer.write(data),
    close: async () => {
      try {
        await writer.close();
      } catch {
        // stdin is already closed.
      }
      try {
        proc.kill();
      } catch {
        // The server already exited.
      }
    },
  };
  const transport = new JsonRpcTransport(channel, { onLog: log }, options.timeoutMs ?? DEFAULT_TIMEOUT_MS);
  const client = new LspClient({
    transport,
    languageId: spec.languageId,
    documentUri: fileUri(file),
    rootUri: fileUri(root),
    initializationOptions: spec.initializationOptions,
    onLog: log,
    onClose: options.onClose,
    changeDelayMs: CHANGE_DELAY_MS,
  });

  pump(proc, transport, log);
  watchExit(proc, transport, log);
  watchGuest(guest, transport);
  try {
    await client.initialize();
    // didChange opens the document when it is not open yet.
    client.didChange(options.code);
    return client;
  } catch (error) {
    await client.dispose().catch(() => undefined);
    throw error;
  }
}

/**
 * Writes the source from inside the guest. A host-side write to the shared
 * MemoryFs can stay invisible to the guest's 9p mount for about a second; the
 * guest's own write is visible immediately, so the server can start without
 * waiting out the mount cache.
 */
async function writeSource(guest: VmGuest, file: string, code: string): Promise<void> {
  const result = await guest.vm.exec(
    'sh',
    ['-c', 'mkdir -p "$(dirname "$1")" && cat > "$1"', 'sh', file],
    { cwd: '/work', input: code },
  );
  if (result.exitCode === 0) return;
  const detail = (result.stderr || result.stdout).trim();
  throw new Error(
    `Writing ${file} in the guest failed (exit ${result.exitCode})${detail ? `: ${detail}` : ''}`,
  );
}

/** Runs the registry's optional project scaffolding commands in order. */
async function runPrepare(
  guest: VmGuest,
  spec: LspServerSpec,
  file: string,
  code: string,
  log: (line: string) => void,
): Promise<void> {
  const prepared = await spec.prepare?.(file, code);
  if (!prepared) return;
  const commands: GuestCommand[] = Array.isArray(prepared) ? prepared : [prepared];
  for (const command of commands) {
    log(`[lsp] ${[command.command, ...command.args].join(' ')}`);
    const result = await guest.vm.exec(command.command, command.args, {
      cwd: '/work',
      env: command.env ?? spec.env,
      input: command.input,
    });
    if (result.exitCode === 0) continue;
    const detail = (result.stderr || result.stdout).trim();
    throw new Error(
      `Preparing the language server failed (exit ${result.exitCode})${detail ? `: ${detail}` : ''}`,
    );
  }
}

/** Feeds stdout to the transport and turns stderr into log lines. */
function pump(
  proc: Subprocess,
  transport: JsonRpcTransport,
  log: (line: string) => void,
): void {
  void (async (): Promise<void> => {
    const reader = proc.stdout.getReader();
    try {
      for (;;) {
        const { value, done } = await reader.read();
        if (done) return;
        transport.push(value);
      }
    } catch {
      // The stream was cancelled when the server exited.
    }
  })();

  void (async (): Promise<void> => {
    const reader = proc.stderr.getReader();
    const decoder = new TextDecoder();
    const lines = lineSplitter((line) => log(`[lsp] ${line}`));
    try {
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        lines.push(decoder.decode(value, { stream: true }));
      }
    } catch {
      // The stream was cancelled when the server exited.
    }
    lines.push(decoder.decode());
    lines.flush();
  })();
}

/** Fails in-flight requests when the server dies instead of leaving them hanging. */
function watchExit(
  proc: Subprocess,
  transport: JsonRpcTransport,
  log: (line: string) => void,
): void {
  void proc.ended.then(
    (end) => {
      const detail = end.type === 'exit' ? `exit ${end.code}` : end.type;
      log(`[lsp] server ended (${detail})`);
      void transport.dispose(new Error(`The language server exited (${detail})`));
    },
    () => {
      void transport.dispose(new Error('The language server process was lost'));
    },
  );
}

/**
 * A kernel crash (out of memory, a stopped guest) may never settle the
 * subprocess's exit promise, so the guest's own exit closes the transport too.
 */
function watchGuest(guest: VmGuest, transport: JsonRpcTransport): void {
  void guest.vm.exited.then(
    () => transport.dispose(new Error('The VM guest exited')),
    () => transport.dispose(new Error('The VM guest exited')),
  );
}
