// Rebuilds the flat apt mirror's index and signatures after its .debs change.
//
// The mirror is a single `./` suite served at public/vm/apt: Packages is
// regenerated from every .deb in the repository directory, Release lists it,
// and InRelease/Release.gpg are signed with the repo-local key so apt can
// verify the mirror without touching the user's default keyring.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * Regenerates Packages, Release, InRelease and Release.gpg for the mirror.
 * `repoDir` holds the .deb files, `aptDir` is the mirror root (keyring lives
 * in `aptDir/.gnupg`) and `arch` is the guest architecture.
 */
export function reindexAptMirror({ repoDir, aptDir, arch = 'arm64' }) {
  const packages = execFileSync('dpkg-scanpackages', ['-m', '.'], {
    cwd: repoDir,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
  });
  writeFileSync(resolve(repoDir, 'Packages'), packages);

  const md5 = execFileSync('md5sum', ['Packages'], { cwd: repoDir, encoding: 'utf8' }).split(' ')[0];
  const sha256 = execFileSync('sha256sum', ['Packages'], { cwd: repoDir, encoding: 'utf8' }).split(' ')[0];
  const size = execFileSync('stat', ['-c%s', 'Packages'], { cwd: repoDir, encoding: 'utf8' }).trim();
  const date = new Date().toUTCString();
  const release = [
    'Origin: codebro',
    'Label: codebro',
    'Suite: stable',
    'Codename: codebro',
    `Architectures: ${arch}`,
    'Components: main',
    'Description: codebro local apt mirror',
    `Date: ${date}`,
    'MD5Sum:',
    ` ${md5} ${size.padStart(16)} Packages`,
    'SHA256:',
    ` ${sha256} ${size.padStart(16)} Packages`,
    '',
  ].join('\n');
  writeFileSync(resolve(repoDir, 'Release'), release);

  // A repo-local signing key keeps the dev HTTP mirror verifiable without
  // touching the user's default keyring.
  const keyring = resolve(aptDir, '.gnupg');
  const keyName = 'codebro apt <apt@codebro.local>';
  const gpg = (...args) =>
    execFileSync('gpg', ['--homedir', keyring, '--batch', '--yes', ...args], { stdio: 'inherit' });
  if (!existsSync(keyring)) {
    mkdirSync(keyring, { recursive: true, mode: 0o700 });
    gpg('--passphrase', '', '--quick-gen-key', keyName, 'rsa2048', 'sign', '0');
  }
  gpg('--armor', '--export', 'apt@codebro.local', '-o', resolve(aptDir, 'codebro-apt.asc'));
  gpg('--armor', '--detach-sign', '-o', resolve(repoDir, 'Release.gpg'), resolve(repoDir, 'Release'));
  gpg('--clearsign', '-o', resolve(repoDir, 'InRelease'), resolve(repoDir, 'Release'));
}
