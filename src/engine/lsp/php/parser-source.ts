/**
 * The vendored nikic/php-parser sources, bundled as raw text.
 *
 * The PHP analyzer runs inside the already-vendored php-wasm runtime, which
 * has no package manager and no network: the parser classes have to travel
 * with the worker. `import.meta.glob` inlines every file under
 * `php-parser/lib/PhpParser` into the worker chunk, and the analyzer writes
 * them into php-wasm's in-memory filesystem once per worker (see php-worker.ts)
 * where a small autoloader requires them by class name.
 *
 * The tree is pinned in `php-parser/VERSION` (upstream version, tarball
 * sha256, license): it is vendored rather than fetched because it must exist
 * at build time, unlike the wasm runtimes under public/wasm.
 */
const modules = import.meta.glob('./php-parser/lib/PhpParser/**/*.php', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const PREFIX = './php-parser/lib/PhpParser/';

/** Guest path of the parser tree in the php-wasm filesystem. */
export const PARSER_ROOT = '/php-parser/lib/PhpParser';

/** Parser class files as [path relative to PARSER_ROOT, source]. */
export const PARSER_FILES: ReadonlyArray<readonly [string, string]> = Object.entries(modules)
  .map(([path, source]) => [path.slice(PREFIX.length), source] as const)
  .sort(([left], [right]) => left.localeCompare(right));

/** Every directory the parser files need, parents before children. */
export function parserDirectories(): string[] {
  const directories = new Set<string>();
  const addAncestors = (path: string): void => {
    const segments = path.split('/').filter(Boolean);
    segments.pop();
    let current = '';
    for (const segment of segments) {
      current += `/${segment}`;
      directories.add(current);
    }
  };
  addAncestors(`${PARSER_ROOT}/placeholder.php`);
  for (const [path] of PARSER_FILES) addAncestors(`${PARSER_ROOT}/${path}`);
  return [...directories].sort((left, right) => left.length - right.length);
}
