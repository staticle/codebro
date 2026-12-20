#!/usr/bin/env node
// Generates the fast-engine programs and compiles them in the Docker shim.
//
//   npm run test:templates              # every language and fixture
//   TEMPLATE_FILTER=go,rust npm run test:templates
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const image = 'codebro-template-check';

function run(command, args) {
  const result = spawnSync(command, args, { cwd: root, stdio: 'inherit' });
  if (result.status !== 0) process.exit(result.status ?? 1);
}

run(process.execPath, ['scripts/harness-fixtures.mjs']);
run('docker', ['build', '-t', image, path.join(root, 'docker')]);

const dockerArgs = ['run', '--rm'];
if (process.env.TEMPLATE_FILTER) {
  dockerArgs.push('-e', `TEMPLATE_FILTER=${process.env.TEMPLATE_FILTER}`);
}
if (process.env.TEMPLATE_SLUG) {
  dockerArgs.push('-e', `TEMPLATE_SLUG=${process.env.TEMPLATE_SLUG}`);
}
dockerArgs.push('-v', `${path.join(root, 'docker/fixtures')}:/fixtures:ro`);
// The runner is mounted too, so edits do not need an image rebuild.
dockerArgs.push('-v', `${path.join(root, 'docker/run.py')}:/usr/local/bin/run-templates:ro`);
dockerArgs.push(image);
run('docker', dockerArgs);
