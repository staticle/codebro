/**
 * Runs one Docker shard of generated harness programs and waits for it.
 *
 * `docker run` stays in the foreground, so a killed session would otherwise
 * leave the container running with nothing to collect its results; the signal
 * handlers below remove every shard this process started.
 */
import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

/** Containers this process owns. */
const activeShards = new Set<string>();
let cleanupInstalled = false;

/** Removes every container this process started. */
function stopShards(): void {
  for (const name of activeShards) {
    spawnSync('docker', ['rm', '-f', name], { stdio: 'ignore' });
  }
  activeShards.clear();
}

/** A killed session must not leave shard containers running on the host. */
function installCleanup(): void {
  if (cleanupInstalled) return;
  cleanupInstalled = true;
  const stop = (code: number) => () => {
    stopShards();
    process.exit(code);
  };
  process.once('SIGINT', stop(130));
  process.once('SIGTERM', stop(143));
  process.once('exit', stopShards);
}

/** What one shard container mounts and how it runs. */
interface ShardOptions {
  /** Unique container name. */
  name: string;
  /** Log label, such as `shard 0`. */
  label: string;
  /** Host directory mounted read-only at /fixtures. */
  fixtures: string;
  /** Host directory mounted at /results; created here. */
  results: string;
  /** Host path of `docker/run.py`, mounted as the runner. */
  runner: string;
  /** Worker processes inside the container. */
  jobs: number;
  /** Container memory cap, such as `12g`. */
  memory: string;
  /** Image tag; defaults to the template shim's. */
  image?: string;
}

/** The manifest entries and per-fixture build errors a shard fills. */
interface FixtureRoot {
  entries: Record<string, unknown>[];
  errors: Map<string, string>;
}

/** Resets a shard's fixture directory and returns its manifest sinks. */
export function openFixtureRoot(root: string): FixtureRoot {
  // Kept under build/ so the template shim owns docker/fixtures exclusively
  // (Docker creates root-owned files that the host user cannot remove).
  rmSync(root, { recursive: true, force: true });
  mkdirSync(root, { recursive: true });
  return { entries: [], errors: new Map() };
}

/** Writes the manifest the Docker runner reads. */
export function writeManifest(root: string, entries: Record<string, unknown>[]): void {
  writeFileSync(path.join(root, 'manifest.json'), `${JSON.stringify({ entries }, null, 2)}\n`);
}

/** Runs one shard container to completion, rejecting when it fails. */
export function runShard(options: ShardOptions): Promise<void> {
  installCleanup();
  mkdirSync(options.results, { recursive: true });
  const name = options.name;
  activeShards.add(name);
  return new Promise((resolve, reject) => {
    const child = spawn(
      'docker',
      [
        'run',
        '--rm',
        '--name',
        name,
        // Bounds the blast radius of a runaway program: the cgroup kills it
        // before the host OOM killer reaches for the desktop's session.
        '--memory',
        options.memory,
        '--memory-swap',
        options.memory,
        '--pids-limit',
        '1024',
        '-e',
        'MODE=run',
        '-e',
        `JOBS=${options.jobs}`,
        '-v',
        `${options.fixtures}:/fixtures:ro`,
        '-v',
        `${options.results}:/results`,
        '-v',
        `${options.runner}:/usr/local/bin/run-templates:ro`,
        options.image ?? 'codebro-template-check',
      ],
      { stdio: ['ignore', 'pipe', 'pipe'] },
    );
    let output = '';
    child.stdout.on('data', (chunk: Buffer) => {
      output += chunk.toString();
    });
    child.stderr.on('data', (chunk: Buffer) => {
      output += chunk.toString();
    });
    child.on('error', (error) => {
      activeShards.delete(name);
      reject(error);
    });
    child.on('close', (code) => {
      activeShards.delete(name);
      const lines = output.trim().split('\n').filter(Boolean);
      const summary = lines[lines.length - 1] ?? 'no output';
      if (code === 0) {
        console.log(`  ${options.label}: ${summary}`);
        resolve();
      } else {
        reject(new Error(`docker ${options.label} exited ${code}: ${summary}`));
      }
    });
  });
}
