import type { Page } from '@playwright/test';
import { test, expect, openHarness } from './fixtures';

/**
 * Performance profile of the guest the app boots.
 *
 * Reports where boot time goes, how long a guest round trip takes, what a
 * CPU-bound guest workload costs, and - when the dev server runs with
 * `VITE_VM_PROFILE=1` - unkernel's sampling profile of the emulator. The
 * numbers are logged, not asserted against a machine-specific budget; the
 * structural expectations (a working JIT, a boot under a minute) are.
 */

interface BootStage {
  stage: string;
  at: number;
  detail?: string;
}

interface Stats {
  uptimeMs: number;
  compileMs: number;
  cpus: number;
  /** Set when the guest got fewer CPUs than asked for, and why. */
  cpuLimit?: { requested: number; reason: string };
  jit: {
    enabled: boolean;
    requested: boolean;
    compiled: number;
    live: number;
    failed: number;
    refused: number;
    compileMs: number;
    maxCompileMs: number;
    bytes: number;
  };
  block: { reads: number; writes: number; bytesRead: number; bytesWritten: number };
  switches: number;
  idles: number;
  yields: number;
}

interface ProfileReport {
  hz: number;
  timeSampling: boolean;
  insnPeriod: number;
  durationMs: number;
  totals: { user: number; kernel: number; idle: number; insns: number; dropped: number };
  comms: { comm: string; user: number; kernel: number; insns: number }[];
  files: { path: string; timeSamples: number; insnSamples: number }[];
  sites: { path: string; off: string; symbol?: string; timeSamples: number; insnSamples: number }[];
}

interface MemoryReport {
  bytes: number;
  entries: { bytes: number; scope: string; types: string[] }[];
}

function ms(value: number): string {
  return `${Math.round(value)}ms`;
}

function mib(bytes: number): string {
  return `${Math.round(bytes / 1024 / 1024)}MiB`;
}

/** The tab's memory (page plus its workers), largest entries first. */
async function logMemory(page: Page, label: string): Promise<void> {
  const report = (await page.evaluate(() => window.e2e.memory())) as MemoryReport | null;
  if (!report) {
    console.log(`${label}: memory measurement unavailable`);
    return;
  }
  console.log(`${label}: total=${mib(report.bytes)}`);
  for (const entry of [...report.entries].sort((a, b) => b.bytes - a.bytes).slice(0, 6)) {
    console.log(`  ${mib(entry.bytes).padStart(8)} ${entry.types.join(',') || '-'} ${entry.scope}`);
  }
}

/** The guest's own view of its memory, and its largest processes. */
async function logGuest(page: Page, label: string): Promise<void> {
  const free = await page.evaluate(() => window.e2e.exec('free', ['-m']));
  if (free.exitCode === 0) console.log(`${label} free:\n${free.stdout.trim()}`);
  const top = await page.evaluate(() =>
    window.e2e.exec('sh', ['-c', 'ps -eo rss,comm --sort=-rss | head -n 8']),
  );
  if (top.exitCode === 0) console.log(`${label} top rss (KiB):\n${top.stdout.trim()}`);
}

test('profiles the guest', async ({ workerPage: page }) => {
  test.setTimeout(30 * 60_000);
  await openHarness(page);

  const boot = (await page.evaluate(() => window.e2e.boot())) as {
    ms: number;
    worker: boolean;
    timeline: BootStage[];
  };
  const stages = boot.timeline.filter((stage) => stage.stage !== 'download');
  const base = stages[0]?.at ?? 0;
  console.log(`boot total: ${ms(boot.ms)} (worker=${boot.worker})`);
  for (const stage of stages) {
    console.log(`  ${stage.stage.padEnd(11)} +${ms(stage.at - base)} ${stage.detail ?? ''}`);
  }
  expect(boot.ms).toBeLessThan(60_000);

  const initial = (await page.evaluate(() => window.e2e.stats())) as Stats;
  console.log(
    `stats: uptime=${ms(initial.uptimeMs)} compile=${ms(initial.compileMs)} cpus=${initial.cpus}` +
      (initial.cpuLimit ? ` (asked ${initial.cpuLimit.requested}: ${initial.cpuLimit.reason})` : '') +
      ` jit=${initial.jit.enabled ? 'on' : 'off'}/${initial.jit.requested ? 'requested' : 'off'} ` +
      `compiled=${initial.jit.compiled} live=${initial.jit.live} failed=${initial.jit.failed} refused=${initial.jit.refused} ` +
      `jitCompile=${ms(initial.jit.compileMs)} max=${ms(initial.jit.maxCompileMs)} bytes=${initial.jit.bytes}`,
  );
  expect(initial.jit.enabled).toBe(true);
  await logMemory(page, 'memory after boot');
  await logGuest(page, 'guest after boot');

  // Round-trip latency of a trivial command: the floor for every guest step
  // (a compile, an apt install, a DAP request).
  const roundTrips: number[] = [];
  for (let i = 0; i < 10; i += 1) {
    const result = await page.evaluate(() => window.e2e.exec('true', []));
    roundTrips.push(result.ms);
  }
  roundTrips.sort((a, b) => a - b);
  console.log(
    `exec true: min=${ms(roundTrips[0])} median=${ms(roundTrips[5])} max=${ms(roundTrips[9])}`,
  );

  // A CPU-bound guest workload: a shell loop is pure guest execution, so its
  // cost is what the emulator's JIT (or its absence) buys.
  const loop = await page.evaluate(() =>
    window.e2e.exec('sh', ['-c', 'i=0; while [ $i -lt 20000 ]; do i=$((i+1)); done; echo $i']),
  );
  console.log(`shell loop 20000: ${ms(loop.ms)} (${loop.stdout.trim()})`);
  expect(loop.stdout.trim()).toBe('20000');

  // A compiler run: gcc on the e2e program, written through the mount.
  const source = [
    '#include <stdio.h>',
    'int main(void) {',
    '  long sum = 0;',
    '  for (int i = 0; i < 1000; i++) sum += i;',
    '  printf("%ld\\n", sum);',
    '  return 0;',
    '}',
    '',
  ].join('\n');
  const write = await page.evaluate(
    (input) => window.e2e.exec('sh', ['-c', 'cat > /work/perf.c'], input),
    source,
  );
  expect(write.exitCode).toBe(0);
  const compile = await page.evaluate(() =>
    window.e2e.exec('gcc', ['-O0', '-o', '/work/perf.out', '/work/perf.c']),
  );
  console.log(`gcc compile: ${ms(compile.ms)} (exit ${compile.exitCode})`);
  expect(compile.exitCode).toBe(0);
  const run = await page.evaluate(() => window.e2e.exec('/work/perf.out', []));
  console.log(`gcc binary run: ${ms(run.ms)} (${run.stdout.trim()})`);
  expect(run.stdout.trim()).toBe('499500');

  const after = (await page.evaluate(() => window.e2e.stats())) as Stats;
  console.log(
    `after: jit compiled=${after.jit.compiled} live=${after.jit.live} refused=${after.jit.refused} ` +
      `bytes=${after.jit.bytes} compile=${ms(after.jit.compileMs)} max=${ms(after.jit.maxCompileMs)} ` +
      `block reads=${after.block.reads} writes=${after.block.writes} ` +
      `read=${(after.block.bytesRead / 1024 / 1024).toFixed(1)}MiB ` +
      `written=${(after.block.bytesWritten / 1024 / 1024).toFixed(1)}MiB ` +
      `switches=${after.switches} idles=${after.idles} yields=${after.yields}`,
  );
  await logMemory(page, 'memory after workload');
  await logGuest(page, 'guest after workload');

  const report = (await page.evaluate(() => window.e2e.profile())) as ProfileReport | undefined;
  if (!report) {
    console.log('profile: off (start the dev server with VITE_VM_PROFILE=1 to sample the guest)');
    return;
  }
  console.log(
    `profile: ${ms(report.durationMs)} hz=${report.hz} timeSampling=${report.timeSampling} ` +
      `insnPeriod=${report.insnPeriod} user=${report.totals.user} kernel=${report.totals.kernel} ` +
      `idle=${report.totals.idle} insns=${report.totals.insns} dropped=${report.totals.dropped}`,
  );
  const top = <T extends { timeSamples: number; insnSamples: number }>(list: T[]): T[] =>
    [...list]
      .sort((a, b) => b.timeSamples + b.insnSamples - (a.timeSamples + a.insnSamples))
      .slice(0, 12);
  const comms = [...report.comms]
    .sort((a, b) => b.user + b.kernel + b.insns - (a.user + a.kernel + a.insns))
    .slice(0, 12);
  for (const comm of comms) {
    console.log(
      `  comm ${comm.comm.padEnd(16)} user=${comm.user} kernel=${comm.kernel} insns=${comm.insns}`,
    );
  }
  for (const file of top(report.files)) {
    console.log(
      `  file ${file.path.padEnd(40)} time=${file.timeSamples} insns=${file.insnSamples}`,
    );
  }
  for (const site of top(report.sites)) {
    console.log(
      `  site ${site.path}@${site.off} ${site.symbol ?? ''} time=${site.timeSamples} insns=${site.insnSamples}`,
    );
  }
});
