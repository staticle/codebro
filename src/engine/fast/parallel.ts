/**
 * Case-level parallelism for the fast engine.
 *
 * A language's harness runs its whole case list in one worker process, so the
 * only way to overlap cases is to split the list across workers. `chunkCases`
 * keeps the chunks contiguous (so results merge back in order) and `WorkerPool`
 * reuses idle workers, caps concurrency per language and discards a worker
 * that timed out or crashed.
 */
import type { TestCase } from '../../types';

/** Splits cases into at most `count` contiguous chunks. */
export function chunkCases(cases: TestCase[], count: number): TestCase[][] {
  const size = Math.max(1, Math.min(count, cases.length));
  const chunks: TestCase[][] = [];
  const perChunk = Math.ceil(cases.length / size);
  for (let start = 0; start < cases.length; start += perChunk) {
    chunks.push(cases.slice(start, start + perChunk));
  }
  return chunks;
}

/** How many workers a language may use for one run. */
export function parallelWorkers(language: string, caseCount: number): number {
  const limit = PARALLEL_LIMITS[language] ?? 1;
  if (caseCount < PARALLEL_THRESHOLD) return 1;
  return Math.max(1, Math.min(limit, Math.ceil(caseCount / 8)));
}

/** Interpreted runtimes start cheaply, so they parallelize sooner. */
const PARALLEL_THRESHOLD = 16;

/** Concurrency caps: compiled toolchains are memory-hungry and compile per worker. */
const PARALLEL_LIMITS: Record<string, number> = {
  javascript: 4,
  typescript: 4,
  php: 4,
  python: 2,
  python3: 2,
  ruby: 2,
  go: 2,
  c: 2,
  cpp: 2,
  java: 2,
  rust: 2,
  csharp: 2,
  swift: 2,
  scala: 2,
  kotlin: 2,
  dart: 2,
  elixir: 2,
  erlang: 2,
};

/**
 * How long a released worker may sit idle before it is terminated. Compiled
 * toolchains hold hundreds of megabytes each, and a session that tries many
 * languages would otherwise keep every toolchain alive for the tab's life
 * until the browser runs the machine out of memory. Matches the LSP pool's
 * idle budget: long enough that back-to-back runs reuse the warm worker,
 * short enough that a forgotten language lets its memory go.
 */
const IDLE_MS = 30_000;

/** A pool of workers that hands out idle workers and caps concurrency. */
export class WorkerPool {
  private workers: Worker[] = [];
  private busy = new Set<Worker>();
  private waiting: (() => void)[] = [];
  private idleTimers = new Map<Worker, ReturnType<typeof setTimeout>>();

  constructor(
    private readonly create: () => Worker,
    private readonly max: number,
  ) {}

  /** Waits for an idle worker, creating one when the pool has room. */
  async acquire(): Promise<Worker> {
    const idle = this.workers.find((worker) => !this.busy.has(worker));
    if (idle) {
      const timer = this.idleTimers.get(idle);
      if (timer !== undefined) {
        clearTimeout(timer);
        this.idleTimers.delete(idle);
      }
      this.busy.add(idle);
      return idle;
    }
    if (this.workers.length < this.max) {
      const worker = this.create();
      this.workers.push(worker);
      this.busy.add(worker);
      return worker;
    }
    await new Promise<void>((resolve) => this.waiting.push(resolve));
    return this.acquire();
  }

  /** Returns a worker; a broken one is terminated and replaced on demand. */
  release(worker: Worker, broken = false): void {
    this.busy.delete(worker);
    if (broken) {
      this.drop(worker);
    } else {
      this.scheduleIdleEviction(worker);
    }
    const next = this.waiting.shift();
    if (next) next();
  }

  /** Terminates every worker; the pool is unusable afterwards. */
  terminate(): void {
    for (const timer of this.idleTimers.values()) clearTimeout(timer);
    this.idleTimers.clear();
    for (const worker of this.workers) worker.terminate();
    this.workers = [];
    this.busy.clear();
    for (const next of this.waiting.splice(0)) next();
  }

  private drop(worker: Worker): void {
    const timer = this.idleTimers.get(worker);
    if (timer !== undefined) {
      clearTimeout(timer);
      this.idleTimers.delete(worker);
    }
    worker.terminate();
    this.workers = this.workers.filter((candidate) => candidate !== worker);
  }

  private scheduleIdleEviction(worker: Worker): void {
    const existing = this.idleTimers.get(worker);
    if (existing !== undefined) clearTimeout(existing);
    this.idleTimers.set(
      worker,
      setTimeout(() => {
        this.idleTimers.delete(worker);
        // Re-acquired while the timer was pending: keep the warm worker.
        if (this.busy.has(worker)) return;
        this.drop(worker);
      }, IDLE_MS),
    );
  }
}
