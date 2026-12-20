/**
 * Company tags from liquidslr/leetcode-company-wise-problems.
 *
 * Each company directory holds five CSVs; `5. All.csv` lists every problem the
 * company is known to ask, with a frequency score. The stage maps the CSV's
 * problem link to the doocs slug and keeps the companies per problem, most
 * frequently asked first.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

/** One company's row for a problem. */
interface CompanyEntry {
  company: string;
  frequency: number;
}

/** Splits one CSV line, honoring quoted fields. */
function csvFields(line: string): string[] {
  const fields: string[] = [];
  let current = '';
  let quoted = false;
  for (const char of line) {
    if (char === '"') {
      quoted = !quoted;
      continue;
    }
    if (char === ',' && !quoted) {
      fields.push(current);
      current = '';
      continue;
    }
    current += char;
  }
  fields.push(current);
  return fields;
}

/** The problem slug in a `https://leetcode.com/problems/<slug>` link. */
function linkSlug(link: string): string | undefined {
  return /\/problems\/([^/?#]+)/.exec(link)?.[1];
}

/** Reads every company's `5. All.csv` into slug -> companies, by frequency. */
export function readCompanies(repo: string): Map<string, string[]> {
  const result = new Map<string, CompanyEntry[]>();
  const weights = new Map<string, number>();
  for (const company of readdirSync(repo)) {
    const file = path.join(repo, company, '5. All.csv');
    if (!existsSync(file)) continue;
    const lines = readFileSync(file, 'utf8').split('\n');
    let rows = 0;
    for (const line of lines.slice(1)) {
      if (!line.trim()) continue;
      const fields = csvFields(line);
      const slug = linkSlug(fields[4] ?? '');
      if (!slug) continue;
      rows++;
      const entries = result.get(slug) ?? [];
      entries.push({ company, frequency: Number(fields[2]) || 0 });
      result.set(slug, entries);
    }
    weights.set(company, rows);
  }
  // Frequency first; ties go to the company that asks the most problems overall,
  // so a problem's top list leads with the familiar names rather than a
  // coincidental alphabetical order.
  const companies = new Map<string, string[]>();
  for (const [slug, entries] of result) {
    entries.sort(
      (left, right) =>
        right.frequency - left.frequency ||
        (weights.get(right.company) ?? 0) - (weights.get(left.company) ?? 0) ||
        left.company.localeCompare(right.company),
    );
    companies.set(slug, entries.map((entry) => entry.company));
  }
  return companies;
}

/** Writes `build/leetcode/companies.json`. */
export function writeCompanies(root: string, companies: Map<string, string[]>): string {
  const out = path.join(root, 'build/leetcode/companies.json');
  mkdirSync(path.dirname(out), { recursive: true });
  writeFileSync(out, `${JSON.stringify(Object.fromEntries(companies))}\n`);
  return out;
}

/** Reads `build/leetcode/companies.json`, or an empty map when it is absent. */
export function readCompanyMap(root: string): Map<string, string[]> {
  const file = path.join(root, 'build/leetcode/companies.json');
  if (!existsSync(file)) return new Map();
  return new Map(Object.entries(JSON.parse(readFileSync(file, 'utf8')) as Record<string, string[]>));
}
