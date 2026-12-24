import { CODELINGO_DSA_TRACK } from '../../learn/codelingo';
import { LANGUAGES } from '../../languages';

/**
 * The URL slugs naming a CodeLingo track: the DSA and Engineering roadmaps plus
 * one per playground language (`python` shares `python3`'s track, so it is
 * skipped here exactly as `./index` skips it when building tracks).
 *
 * This mirrors the track set in `./index` without importing any lesson content,
 * so the router can tell a track page from a lesson page without loading the
 * curriculum. The curriculum belongs to the lazy learn pages, not the app
 * shell; importing `trackForSlug` from `./index` here would pull every
 * language's units and guides into the entry chunk.
 */
export const TRACK_SLUGS: ReadonlySet<string> = new Set([
  CODELINGO_DSA_TRACK,
  'engineering',
  ...LANGUAGES.filter((language) => language.id !== 'python').map((language) => language.id),
]);

/** Whether a URL slug names a CodeLingo track rather than a single lesson. */
export function isTrackSlug(slug: string): boolean {
  return TRACK_SLUGS.has(slug);
}