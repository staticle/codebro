#!/usr/bin/env node
// Final pass over public/vm/distros.json before a deploy: recompute every
// asset's content version from the files on disk.
//
// The deploy workflow restores the fat image from the actions cache, which
// skips the image build that would otherwise record the version. Without this
// pass the image keeps its old URL and returning browsers stay on the copy
// they downloaded a year ago (the /vm/* cache is immutable).
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readIndex, syncVersions, writeIndex } from './vm-index.mjs';

const dir = resolve(dirname(fileURLToPath(import.meta.url)), '../public/vm');
const index = await syncVersions(dir, readIndex(dir));
writeIndex(dir, index);
console.log(`[vm] distros.json versions: ${JSON.stringify(index.versions)}`);
