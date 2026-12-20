#!/usr/bin/env node
// Builds the pinned java-language-server source and vendors it into the local
// apt mirror as a .deb.
//
//   node scripts/fetch-java-ls.mjs scripts/java-ls.json [--force]
//
// Unlike fetch-archive-lsp.mjs this server publishes no release archive, so the
// script builds from source: it downloads the pinned commit and Maven, applies
// scripts/patches/java-language-server.patch (Java 21 bytecode and hover fixes),
// runs `mvn package` with the host's JDK 21+, and packs the jars under the
// manifest's installDir. The guest runs the jar on its own OpenJDK 21.
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  downloadPinned,
  loadManifest,
  packDeb,
  writeLaunchers,
} from './vendored-deb.mjs';

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const { manifest, force, staging, aptDir, repoDir, deb, cacheDir } = loadManifest(
  process.argv.slice(2),
  'java-ls',
);

/** Unpacks a tarball into a clean directory and returns its single root. */
function unpack(archive, name) {
  const target = resolve(cacheDir, name);
  rmSync(target, { recursive: true, force: true });
  mkdirSync(target, { recursive: true });
  execFileSync('tar', ['-xzf', archive, '-C', target]);
  const roots = readdirSync(target).filter((entry) => entry !== '__MACOSX');
  if (roots.length !== 1) {
    throw new Error(`${manifest.package}: expected one root in ${archive}, found ${roots.join(' ')}`);
  }
  return resolve(target, roots[0]);
}

/** The host JDK's home, which Maven compiles with; the jar targets Java 21. */
function javaHome() {
  const probe = spawnSync('java', ['-XshowSettings:properties', '-version'], {
    encoding: 'utf8',
  });
  const text = `${probe.stdout}\n${probe.stderr}`;
  const home = /java\.home = (.+)/.exec(text)?.[1]?.trim();
  const version = Number(/java\.version = (\d+)/.exec(text)?.[1]);
  if (!home || !(version >= 21)) {
    throw new Error(
      `${manifest.package}: needs a JDK 21+ on the host to build (found ${version || 'none'}).`,
    );
  }
  return home;
}

const source = await downloadPinned(
  manifest.source.url,
  manifest.source.sha256,
  cacheDir,
  force,
);
const mavenArchive = await downloadPinned(
  manifest.maven.url,
  manifest.maven.sha256,
  cacheDir,
  force,
);

const root = unpack(source, 'source');
execFileSync('patch', ['-p1', '-i', resolve(repositoryRoot, manifest.patch)], {
  cwd: root,
  stdio: 'inherit',
});

const mavenRoot = unpack(mavenArchive, 'maven');
const home = javaHome();
console.log(`build   → ${manifest.package} with ${home}`);
execFileSync(resolve(mavenRoot, 'bin', 'mvn'), ['-q', 'package', '-DskipTests'], {
  cwd: root,
  env: { ...process.env, JAVA_HOME: home },
  stdio: 'inherit',
});

rmSync(staging, { recursive: true, force: true });
const dataDir = resolve(staging, manifest.installDir.slice(1));
const libDir = resolve(dataDir, 'lib');
mkdirSync(libDir, { recursive: true });
for (const name of readdirSync(resolve(root, 'dist/classpath'))) {
  if (name.endsWith('.jar')) cpSync(resolve(root, 'dist/classpath', name), join(libDir, name));
}
writeLaunchers(dataDir, manifest, (body) => `#!/bin/sh\n${body}\n`);

packDeb({
  staging,
  dataDir,
  manifest,
  deb,
  repoDir,
  aptDir,
  detail: `Vendored ${manifest.description} installed under`,
});
