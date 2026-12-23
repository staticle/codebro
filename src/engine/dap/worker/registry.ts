/** Registers the worker-hosted debug backends, one lazy import per language. */
import type { LanguageId } from '../../../types';
import type { DebugBackend } from './backend';

interface BackendModule {
  create(language: LanguageId): DebugBackend;
}

/**
 * Each entry is a dynamic import so a debug session parses only its own
 * language's runtime glue. Adding a language here also routes it away from the
 * in-guest adapter, so an entry must only exist once its backend works.
 */
const BACKENDS: Partial<Record<LanguageId, () => Promise<BackendModule>>> = {
  c: () => import('../backends/cpp/backend'),
  cpp: () => import('../backends/cpp/backend'),
  csharp: () => import('../backends/csharp/backend'),
  dart: () => import('../backends/dart/backend'),
  elixir: () => import('../backends/elixir/backend'),
  erlang: () => import('../backends/erlang/backend'),
  go: () => import('../backends/go/backend'),
  java: () => import('../backends/java/backend'),
  javascript: () => import('../backends/javascript/backend'),
  kotlin: () => import('../backends/kotlin/backend'),
  php: () => import('../backends/php/backend'),
  python: () => import('../backends/python/backend'),
  python3: () => import('../backends/python/backend'),
  racket: () => import('../backends/racket/backend'),
  ruby: () => import('../backends/ruby/backend'),
  rust: () => import('../backends/rust/backend'),
  swift: () => import('../backends/swift/backend'),
  typescript: () => import('../backends/typescript/backend'),
};

/** Whether a wasm backend is registered for `language`. */
export function hasWorkerBackend(language: LanguageId): boolean {
  return BACKENDS[language] !== undefined;
}

/** Loads the backend module for `language`, or null when none is registered. */
export async function loadBackend(language: LanguageId): Promise<DebugBackend | null> {
  const load = BACKENDS[language];
  if (!load) return null;
  const module = await load();
  return module.create(language);
}
