/**
 * The translation memory for the doocs sets published in Chinese.
 *
 * Every Chinese string the problem panel shows is translated once and stored in
 * SQLite keyed by its exact source text. The database is checked in: it is the
 * record of the translation work, so re-extracting, re-verifying or re-ingesting
 * never loses a translation, and no string is ever translated twice.
 */
import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import type { Lookup } from './translate';

/** Where the translation memory lives, relative to the repository root. */
const FILE = path.join('scripts', 'leetcode', 'translations.db');

/** The checked-in translation memory. */
interface TranslationMemory {
  /** The lookup `applyTranslation` reads. */
  lookup: Lookup;
  /** Inserts or replaces translations; returns how many rows were written. */
  put(entries: { source: string; translation: string }[]): number;
  /** The subset of `sources` with no translation yet. */
  missing(sources: string[]): string[];
  /** How many translations the memory holds. */
  count(): number;
  close(): void;
}

/** Opens the translation memory, creating the table on first use. */
export function openTranslationMemory(root: string): TranslationMemory {
  const db = new DatabaseSync(path.join(root, FILE));
  db.exec(`
    CREATE TABLE IF NOT EXISTS translations (
      source TEXT PRIMARY KEY,
      translation TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )
  `);
  const select = db.prepare('SELECT translation FROM translations WHERE source = ?');
  const upsert = db.prepare(`
    INSERT INTO translations (source, translation, updated_at)
    VALUES (?, ?, ?)
    ON CONFLICT(source) DO UPDATE SET
      translation = excluded.translation,
      updated_at = excluded.updated_at
  `);
  const total = db.prepare('SELECT COUNT(*) AS count FROM translations');
  const lookup: Lookup = (source) =>
    (select.get(source) as { translation: string } | undefined)?.translation;
  return {
    lookup,
    put(entries) {
      const now = new Date().toISOString();
      db.exec('BEGIN');
      try {
        for (const entry of entries) upsert.run(entry.source, entry.translation, now);
        db.exec('COMMIT');
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
      return entries.length;
    },
    missing(sources) {
      return sources.filter((source) => lookup(source) === undefined);
    },
    count() {
      return (total.get() as { count: number }).count;
    },
    close() {
      db.close();
    },
  };
}
