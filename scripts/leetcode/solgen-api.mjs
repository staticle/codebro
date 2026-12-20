#!/usr/bin/env node
// Fills the solution queue by driving Gemini's web app in a real browser over
// CDP (Chrome DevTools Protocol). The browser must already be listening, e.g.
//
//   brave-browser --remote-debugging-port=9222 --user-data-dir=/tmp/brave-cdp
//
// and signed in to Gemini.
//
//   node scripts/leetcode/solgen-api.mjs --all
//   node scripts/leetcode/solgen-api.mjs --batch build/leetcode/solgen/batches/b004.json
//   node scripts/leetcode/solgen-api.mjs --all --out /tmp/solgen --tabs 3
//
// `node scripts/leetcode.mjs queue` says which problem needs which language;
// this asks Gemini for those languages and writes one `{ slug: { lang:
// code } }` file per batch — the shape `merge-solutions` and `check-solutions`
// already read. The brief is `build/leetcode/solgen/INSTRUCTIONS.md`.
//
// Writes are incremental and atomic: each answer lands on disk as soon as it
// arrives, so an interrupted run loses at most the requests in flight, and
// re-running skips whatever is already there.
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createGeminiSession } from './gemini-cdp.mjs';

const DEFAULTS = {
  concurrency: 8,
  timeoutMs: 300_000,
  cdp: 'http://127.0.0.1:9222',
  tabs: 2,
  group: 1,
};

/** Ceiling for the scaled per-prompt deadline: a tab that hangs must not hold a
 *  slot for longer than this, however many problems the prompt carried. */
const MAX_ASK_TIMEOUT_MS = 900_000;

/**
 * Used when `build/leetcode/solgen/INSTRUCTIONS.md` is not next to the script,
 * so a copy dropped into another harness still produces compilable code. Keep
 * it in step with that file.
 */
const DEFAULT_BRIEF = `# Translating reference solutions into the missing languages

Every problem already has at least one working solution; port it into the
languages that are missing.

- \`references\` is the algorithm to port. Follow its approach; do not
  substitute your own.
- \`targets\` is the starter template for each language: the shape the harness
  expects (\`class Solution\`, \`impl Solution\`, \`object Solution\`, a plain
  function, ...).
- \`signatures\` is the exact entry point each language must declare: \`entry\` is
  the name, \`params\` the parameter list, \`returns\` the return type. Use them
  verbatim; the harness looks the entry up by name and calls it with those
  argument shapes.

## Output

Every value is the complete source for that language — the whole file the
compiler sees, not a fragment.

## What the harness already provides

- Never declare \`ListNode\` or \`TreeNode\`; the harness emits them. Do not paste
  LeetCode's "Definition for singly-linked list" comment either.
- C++: the harness includes the usual headers and \`using namespace std;\`. Add
  nothing.
- Java: \`import java.io.*;\` and \`import java.util.*;\` are added. Add nothing.
- C#: System, Collections.Generic, IO, Linq, Reflection, Text, Text.Json and
  Threading.Tasks are added.
- Go: the harness adds the imports its driver needs, plus bytes,
  container/heap, container/list, container/ring, math, math/bits, slices, sort,
  strconv, strings, unicode, unicode/utf8 only when your code mentions them.
  Use those freely; write no import block.
- Rust: nothing is added except \`Rc\`/\`RefCell\` for node problems. Write your own
  \`use\` statements for everything else and do not import \`Rc\`/\`RefCell\`.
- Kotlin, Swift, Scala, Dart, PHP, Ruby, Python, JavaScript, TypeScript, C: the
  standard library is available; add nothing.
- C: the usual C headers are included. Follow the starter template's
  out-parameter convention (\`int* returnSize\`, \`int** returnColumnSizes\`)
  exactly as shown.

## Style

- Port the reference algorithm; keep its structure and variable names where the
  language allows.
- Use each language's idioms only where they are mechanical, never to change the
  algorithm.
- Do not write \`main\`, a driver, or test code, and print nothing: the harness
  prints the results. Only the solution entry point.
- Keep helper functions inside the class/object the template shows.

## Verification

Every solution is later executed against generated test cases and compared with
the reference. A translation that compiles but computes something else is worse
than useless. Read the reference carefully; port it exactly.`;

/** Walks up from this file until it finds the repo root, so the script also
 *  works when it is copied into another harness. */
function findRoot() {
  let dir = path.dirname(fileURLToPath(import.meta.url));
  for (;;) {
    if (existsSync(path.join(dir, 'build', 'leetcode', 'solgen', 'INSTRUCTIONS.md'))) return dir;
    const parent = path.dirname(dir);
    if (parent === dir) return process.cwd();
    dir = parent;
  }
}

function parseArgs(argv) {
  const options = { ...DEFAULTS, batches: [], languages: [], all: false, force: false, dryRun: false };
  for (let index = 0; index < argv.length; index++) {
    const raw = argv[index];
    const [flag, inline] = raw.includes('=') ? raw.split(/=(.*)/s, 2) : [raw, undefined];
    const value = () => {
      if (inline !== undefined) return inline;
      const next = argv[++index];
      if (next === undefined || next.startsWith('--')) throw new Error(`${flag} needs a value`);
      return next;
    };
    switch (flag) {
      case '--batch': options.batches.push(value()); break;
      case '--out': options.out = value(); break;
      case '--root': options.root = value(); break;
      case '--instructions': options.instructionsFile = value(); break;
      case '--concurrency': options.concurrency = Number(value()); break;
      case '--timeout-ms': options.timeoutMs = Number(value()); break;
      case '--group': options.group = Math.max(1, Number(value())); break;
      case '--limit': options.limit = Number(value()); break;
      case '--slug': options.slugs = new Set(value().split(',').map((s) => s.trim())); break;
      case '--briefs': options.briefs = value(); break;
      case '--cdp': options.cdp = value(); break;
      case '--tabs': options.tabs = Number(value()); break;
      case '--skip-untyped': options.skipUntyped = true; break;
      case '--languages': options.languages.push(...value().split(',').map((s) => s.trim()).filter(Boolean)); break;
      case '--all': options.all = true; break;
      case '--force': options.force = true; break;
      case '--dry-run': options.dryRun = true; break;
      case '-h':
      case '--help': options.help = true; break;
      default: throw new Error(`unknown flag ${flag}`);
    }
  }
  return options;
}

const USAGE = `usage: node scripts/leetcode/solgen-api.mjs [--all | --batch FILE ...] [options]

  --all                every batch under build/leetcode/solgen/batches
  --batch FILE         one batch file (repeatable)
  --out DIR            where answers land (default build/leetcode/solgen/out)
  --instructions FILE  the brief; defaults to build/leetcode/solgen/INSTRUCTIONS.md
                       when it is next to this script, else a built-in one
  --concurrency N      prompts in flight (default ${DEFAULTS.concurrency}); capped at --tabs
  --group N            problems per prompt (default ${DEFAULTS.group}); see "Batching" below
  --languages a,b      only these targets
  --slug a,b           only these problems
  --limit N            only the first N items of each batch
  --skip-untyped       skip problems whose signature was never typed
  --briefs DIR         per-language guidance (default scripts/leetcode/briefs)
  --force              redo languages already present in the answer file
  --dry-run            print the first prompt and exit
  --timeout-ms N       per-answer deadline (default ${DEFAULTS.timeoutMs})
  --cdp URL            CDP endpoint of the browser running Gemini (default ${DEFAULTS.cdp})
  --tabs N             Gemini tabs in parallel (default ${DEFAULTS.tabs})
  --root DIR           repo root; found by walking up from this script

Answers are written per batch as { "slug": { "language": "source" } }, which is
what \`merge-solutions\` and \`check-solutions\` read.

Batching: --group N puts N problems in one prompt. The answer separates them by
a \`### <n>. <slug>\` heading, so a shifted answer is never filed under the wrong
problem; only problems that want the same language set are grouped together, and
the per-prompt deadline scales with the group size. A group that comes back
without headings is matched by position, and a block whose entry point is not the
one that problem needs is dropped rather than misfiled.`;

/** The part of a problem the model needs: the reference to port, the shape it
 *  must land in, and the signature the harness looks up. */
function promptPayload(item, languages) {
  const targets = {};
  const signatures = {};
  for (const language of languages) {
    if (item.targets?.[language]) targets[language] = item.targets[language];
    if (item.signatures?.[language]) signatures[language] = item.signatures[language];
  }
  return {
    slug: item.slug,
    title: item.title,
    difficulty: item.difficulty,
    functionName: item.functionName,
    params: item.params,
    returns: item.returns,
    description: item.description,
    examples: item.examples,
    references: item.references,
    targets,
    signatures,
  };
}

function languageNotes(languages, briefs) {
  return languages
    .map((language) => briefs?.get(language))
    .filter(Boolean)
    .join('\n\n');
}

/** Builds the per-problem message. Fenced blocks are requested because the
 *  Gemini web app's markdown renderer preserves code fences exactly, while JSON
 *  string escapes (raw newlines, unescaped quotes in code) get mangled. */
function buildPrompt(item, languages, briefs) {
  const payload = promptPayload(item, languages);
  const notes = languageNotes(languages, briefs);
  const output = `Respond with one fenced code block per language and nothing else. Put the language id on the
opening fence line, exactly like this:

\`\`\`${languages[0]}
<complete source>
\`\`\`

Every block holds the complete file that language's compiler sees. The language
ids must be exactly ${languages.join(', ')}.`;
  return `Produce the missing languages for exactly this problem.

\`\`\`json
${JSON.stringify(payload, null, 1)}
\`\`\`
${notes ? `\n# Notes for the languages you are writing\n\n${notes}\n` : ''}
${output}`;
}

/**
 * Builds one message covering several problems. Each answer is introduced by a
 * heading that repeats the slug: the parser files code by that heading, so an
 * answer that drifts out of order can never be attributed to the wrong problem.
 */
function buildGroupPrompt(items, languages, briefs) {
  const payload = items.map((item) => promptPayload(item, languages));
  const notes = languageNotes(languages, briefs);
  const sample = items
    .slice(0, 2)
    .map(
      (item, index) => `### ${index + 1}. ${item.slug}

\`\`\`${languages[0]}
<complete source>
\`\`\``,
    )
    .join('\n\n');
  return `Produce the missing languages for each of the ${items.length} problems below, in the order given.

\`\`\`json
${JSON.stringify(payload, null, 1)}
\`\`\`
${notes ? `\n# Notes for the languages you are writing\n\n${notes}\n` : ''}
# Output

Answer every problem. Start each one with a heading line that repeats its slug
exactly, numbered from 1, then put that problem's fenced code blocks under it:

${sample}

Every block holds the complete file that language's compiler sees. The language
ids must be exactly ${languages.join(', ')}. Write ${items.length} headings, one
per problem, and nothing outside them — no preamble, no summary, no problem left
out.`;
}

/**
 * Drops imports the harness already supplies. Rust rejects a duplicate `use`
 * outright (E0252), and the tree harness always brings `Rc` and `RefCell` into
 * scope, so a solution that imports them itself does not compile.
 */
function sanitize(language, code) {
  if (language !== 'rust') return code;
  return code
    .split('\n')
    .filter((line) => !/^\s*use\s+std::(?:rc::Rc|cell::RefCell)\s*;\s*$/.test(line))
    .join('\n');
}

/** Escapes raw control characters that appear inside JSON string literals,
 *  leaving everything outside strings untouched. ChatGPT-style API responses
 *  are valid JSON already; this is for models that paste code verbatim. */
function escapeControls(text) {
  let out = '';
  let inString = false;
  let escaped = false;
  for (const char of text) {
    if (!inString) {
      if (char === '"') inString = true;
      out += char;
      continue;
    }
    if (escaped) {
      out += char;
      escaped = false;
      continue;
    }
    if (char === '\\') escaped = true;
    else if (char === '"') inString = false;
    else if (char === '\n') { out += '\\n'; continue; }
    else if (char === '\r') { out += '\\r'; continue; }
    else if (char === '\t') { out += '\\t'; continue; }
    else if (char < ' ') { out += `\\u${char.charCodeAt(0).toString(16).padStart(4, '0')}`; continue; }
    out += char;
  }
  return out;
}

/** Pulls `{ slug: { lang: source } }` out of whatever the model returned. */
function parseAnswer(text, slug, languages) {
  let raw = text.trim();
  const fenced = raw.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/);
  if (fenced) raw = fenced[1];
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    // Gemini's web app tends to put raw newlines and tabs inside JSON string
    // values; escaping the control characters is enough to recover the object.
    const start = raw.indexOf('{');
    const end = raw.lastIndexOf('}');
    if (start < 0 || end <= start) throw new Error('response was not JSON');
    const sliced = raw.slice(start, end + 1);
    parsed = JSON.parse(escapeControls(sliced));
  }
  const answer = parsed?.[slug] ?? parsed?.solutions?.[slug] ?? parsed;
  const codes = {};
  for (const language of languages) {
    const code = answer?.[language];
    if (typeof code === 'string' && code.trim()) codes[language] = sanitize(language, code.trimEnd());
  }
  return codes;
}

/** The whole answer for one problem: fenced first, then a bare body under a
 *  language heading, then the JSON shape. */
function parseOne(text, slug, languages) {
  let codes = parseFencedAnswer(text, languages);
  if (!Object.keys(codes).length) codes = parseBareAnswer(text, languages);
  if (!Object.keys(codes).length) codes = parseAnswer(text, slug, languages);
  return codes;
}

/** Whether `code` really defines the entry point this problem needs. Consulted
 *  only when an answer had to be matched by position, so a shifted answer fails
 *  instead of being filed under the wrong problem. */
function declaresEntry(code, item, language) {
  const entry = item.signatures?.[language]?.entry ?? item.functionName;
  return !entry || code.includes(entry);
}

/** Last resort for a model that ignored the headings: the prompt asked for the
 *  problems in order, so a single-language answer whose block count matches is
 *  matched by position, guarded by the entry point each block declares. Any
 *  other shape is left unmatched rather than guessed at. */
function parseGroupByOrder(text, entries, languages) {
  const bySlug = new Map();
  if (languages.length !== 1) return bySlug;
  const blocks = fencedBlocks(text);
  if (blocks.length !== entries.length) return bySlug;
  const language = languages[0];
  entries.forEach((entry, index) => {
    const code = blocks[index].code;
    if (!code || !declaresEntry(code, entry.item, language)) return;
    bySlug.set(entry.item.slug, { [language]: sanitize(language, code) });
  });
  return bySlug;
}

/** The line a group answer uses to introduce a problem. The prompt asks for
 *  `### 1. <slug>`, but the model drifts to `1. <slug>`, `**<slug>**` and a bare
 *  slug; all of them name exactly one of the requested problems, so all of them
 *  count. Anything that is not one of those slugs — the `C` label line, code —
 *  is not a heading. */
const GROUP_HEADING = /^\s{0,3}(?:#{1,6}\s*)?(?:\d+\s*[.):]?\s*)?\**\s*([a-z0-9][a-z0-9-]*)\s*\**\s*:?\s*$/i;

/** Splits a multi-problem answer by the headings the model used, so each
 *  problem's code is filed by name, never by position. */
function parseGroupAnswer(text, entries, languages) {
  const wanted = new Map(entries.map((entry) => [entry.item.slug, entry]));
  const lines = text.split('\n');
  const heads = [];
  const seen = new Set();
  for (let index = 0; index < lines.length; index++) {
    const match = lines[index].match(GROUP_HEADING);
    if (!match) continue;
    const slug = match[1].toLowerCase();
    if (!wanted.has(slug) || seen.has(slug)) continue;
    seen.add(slug);
    heads.push({ slug, index });
  }
  const bySlug = new Map();
  for (const [position, head] of heads.entries()) {
    const end = position + 1 < heads.length ? heads[position + 1].index : lines.length;
    const section = lines.slice(head.index + 1, end).join('\n');
    const codes = parseOne(section, head.slug, wanted.get(head.slug).languages);
    if (Object.keys(codes).length) bySlug.set(head.slug, codes);
  }
  if (bySlug.size) return bySlug;
  return parseGroupByOrder(text, entries, languages);
}

/** Runs `worker` over `tasks` with at most `limit` in flight. */
async function runPool(tasks, limit, worker) {
  let cursor = 0;
  const runners = Array.from({ length: Math.max(1, Math.min(limit, tasks.length)) }, async () => {
    for (;;) {
      const index = cursor++;
      if (index >= tasks.length) return;
      await worker(tasks[index]);
    }
  });
  await Promise.all(runners);
}

/** A problem is typed when every parameter has a type and the return type is
 *  known. Problems that failed to infer one produce confident nonsense: their
 *  signature collapses to `String`/`any`, so the model writes a translation of
 *  a signature that was never meaningful. */
function isTyped(item) {
  return Boolean(item.returns) && (item.params ?? []).every((param) => param.type);
}

/** Info-string aliases for fenced answers; the prompt asks for the exact ids,
 *  but models drift (`c++`, `cs`, `py`, ...). */
const LANGUAGE_ALIASES = {
  py: 'python3',
  python: 'python3',
  js: 'javascript',
  node: 'javascript',
  ts: 'typescript',
  cs: 'csharp',
  'c#': 'csharp',
  'c++': 'cpp',
  cxx: 'cpp',
  golang: 'go',
  rs: 'rust',
  kt: 'kotlin',
  rb: 'ruby',
};

/** Every fenced block in the answer, in the order it appears, with the language
 *  id its fence named (undefined when the fence carried no info string). An
 *  unterminated final fence is kept, since a truncated answer still holds
 *  usable code for the languages it did finish. */
function fencedBlocks(text) {
  const blocks = [];
  const lines = text.split('\n');
  let language;
  let buffer;
  const flush = () => {
    if (buffer !== undefined) blocks.push({ language, code: buffer.join('\n').trim() });
    language = undefined;
    buffer = undefined;
  };
  for (const line of lines) {
    const fence = line.match(/^\s*```\s*([\w+#.-]*)\s*$/);
    if (fence) {
      if (buffer !== undefined) {
        flush();
        continue;
      }
      const id = fence[1].toLowerCase();
      language = LANGUAGE_ALIASES[id] ?? id;
      buffer = [];
      continue;
    }
    if (buffer !== undefined) buffer.push(line);
  }
  flush();
  return blocks;
}

/** Pulls fenced code blocks out of a markdown answer, keyed by language id. A
 *  block counts only when its fence line names one of the requested languages;
 *  an unlabelled fence in a single-language request is that language, since the
 *  model forgot the info string rather than the code. */
function parseFencedAnswer(text, languages) {
  const wanted = new Set(languages);
  const codes = {};
  for (const { language, code } of fencedBlocks(text)) {
    const id = language || (wanted.size === 1 ? [...wanted][0] : '');
    if (!id || !wanted.has(id) || !code) continue;
    codes[id] = sanitize(id, code);
  }
  return codes;
}

/** The language a heading line names, or undefined when the line is not one. */
function labelLanguage(line, wanted) {
  const label = line.replace(/^\s*#{1,6}\s*/, '').replace(/\*\*/g, '').replace(/[:\s]+$/, '').trim().toLowerCase();
  if (!label) return undefined;
  const language = LANGUAGE_ALIASES[label] ?? label;
  return wanted.has(language) ? language : undefined;
}

/** Recovers an answer that is bare code under a language heading. Gemini does
 *  this whenever it skips the requested fences, and the JSON fallback then
 *  slices the first `{` to the last `}`, which is a JavaScript body, not JSON. */
function parseBareAnswer(text, languages) {
  const wanted = new Set(languages);
  const lines = text.split('\n');
  let start = 0;
  let language = languages.length === 1 ? languages[0] : undefined;
  for (let index = 0; index < Math.min(lines.length, 4); index++) {
    const label = labelLanguage(lines[index], wanted);
    if (label) {
      language = label;
      start = index + 1;
      break;
    }
  }
  const code = lines.slice(start).join('\n').trim();
  if (!language || !code) return {};
  if (/^[{\[]/.test(code)) return {}; // the JSON shape, not code
  if (!CODE_START.test(code.split('\n').find((line) => line.trim()) ?? '')) return {};
  return { [language]: sanitize(language, code) };
}

/** First line of a code block: prose answers do not start with one of these. */
const CODE_START =
  /^\s*(?:(?:var|let|const|function|class|def|import|from|using|namespace|package|public|private|protected|static|struct|typedef|enum|union|extern|inline|type|func|impl|fn|mod|use|std|template|int|char|void|long|short|float|double|unsigned|signed|bool|size_t|ssize_t|u?int(?:8|16|32|64)_t)\b|#include|#define|#\s|@|\/\/|\/\*)/;

/** Writes through a temporary file so a crash never leaves a truncated answer. */
function flush(file, answers) {
  const temporary = `${file}.tmp`;
  writeFileSync(temporary, `${JSON.stringify(answers, null, 1)}\n`);
  renameSync(temporary, file);
}

/**
 * Gathers every outstanding item across all batches so a single pool can run
 * them. Pooling per batch would cap concurrency at the batch size: batches hold
 * a handful of items, so `--concurrency 100` would still only ever have five
 * requests in flight.
 */
function collectWork(files, options) {
  const work = [];
  const wanted = new Set(options.languages);
  for (const file of files) {
    const batch = JSON.parse(readFileSync(file, 'utf8'));
    const name = batch.batch ?? path.basename(file, '.json');
    const destination = path.join(options.out, path.basename(file));
    const answers = existsSync(destination) ? JSON.parse(readFileSync(destination, 'utf8')) : {};
    const items = (options.limit ? batch.items.slice(0, options.limit) : batch.items)
      .filter((item) => !options.slugs || options.slugs.has(item.slug))
      .filter((item) => !options.skipUntyped || isTyped(item))
      .map((item) => ({
        item,
        languages: Object.keys(item.targets ?? {}).filter((language) => {
          if (wanted.size && !wanted.has(language)) return false;
          return options.force || !answers[item.slug]?.[language];
        }),
      }))
      .filter((entry) => entry.languages.length > 0);
    if (!items.length) console.log(`[${name}] nothing to do`);
    for (const entry of items) work.push({ name, destination, answers, ...entry });
  }
  return work;
}

/** Chunks the work list into prompts of `size` problems. Items are only grouped
 *  when they want the same language set, so one prompt never mixes a problem
 *  that needs three languages with one that needs one. */
function groupWork(work, size) {
  const groups = [];
  let current = [];
  let key;
  for (const entry of work) {
    const entryKey = entry.languages.join(',');
    if (current.length && (current.length >= size || entryKey !== key)) {
      groups.push(current);
      current = [];
    }
    key = entryKey;
    current.push(entry);
  }
  if (current.length) groups.push(current);
  return groups;
}

/** Runs the prompts and files every answer per problem: a group that comes back
 *  with only some of its problems leaves the rest to be retried, not lost. */
async function runWork(groups, options, total) {
  let written = 0;
  let failed = 0;
  let done = 0;
  const record = (entry, codes, text, error) => {
    done++;
    const { name, destination, answers, item, languages } = entry;
    if (Object.keys(codes).length) {
      answers[item.slug] = { ...(answers[item.slug] ?? {}), ...codes };
      flush(destination, answers);
      written += Object.keys(codes).length;
      const missing = languages.filter((language) => !codes[language]);
      if (missing.length) console.log(`[${done}/${total}] ${name} ${item.slug}: missing ${missing.join(',')}`);
      console.log(`[${done}/${total}] ${name} ${item.slug} -> ${Object.keys(codes).join(',')}`);
      return;
    }
    failed++;
    if (text) {
      const dumpDir = path.join('build', 'leetcode', 'solgen', 'failed');
      mkdirSync(dumpDir, { recursive: true });
      writeFileSync(path.join(dumpDir, `${item.slug}.txt`), text);
    }
    console.log(`[${done}/${total}] ${name} ${item.slug} FAILED: ${error?.message ?? 'no usable languages in the answer'}`);
  };
  await runPool(groups, options.concurrency, async (group) => {
    const languages = group[0].languages;
    let text = '';
    try {
      text = await options.ask(
        group.length === 1
          ? buildPrompt(group[0].item, languages, options.languageBriefs)
          : buildGroupPrompt(group.map((entry) => entry.item), languages, options.languageBriefs),
      );
    } catch (error) {
      for (const entry of group) record(entry, {}, '', error);
      return;
    }
    const bySlug = group.length === 1
      ? new Map([[group[0].item.slug, parseOne(text, group[0].item.slug, languages)]])
      : parseGroupAnswer(text, group, languages);
    for (const entry of group) record(entry, bySlug.get(entry.item.slug) ?? {}, text);
  });
  return { written, failed, items: total };
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    console.log(USAGE);
    return;
  }
  const root = options.root ? path.resolve(options.root) : findRoot();
  const solgen = path.join(root, 'build', 'leetcode', 'solgen');
  options.out = options.out ? path.resolve(options.out) : path.join(solgen, 'out');
  options.concurrency = Math.min(options.concurrency, options.tabs);

  const batches = options.all
    ? readdirSync(path.join(solgen, 'batches')).filter((f) => f.endsWith('.json')).sort()
        .map((f) => path.join(solgen, 'batches', f))
    : options.batches.map((f) => path.resolve(f));
  if (!batches.length) throw new Error('nothing to do: pass --all or --batch FILE');
  // The shared contract travels as the system message, so it is identical on
  // every request and the provider can cache it. Per-language guidance varies
  // with the target set, so it rides along in the user message instead.
  const briefsDir = options.briefs
    ? path.resolve(options.briefs)
    : path.join(root, 'scripts', 'leetcode', 'briefs');
  const commonFile = options.instructionsFile
    ? path.resolve(options.instructionsFile)
    : path.join(briefsDir, 'common.md');
  options.common = existsSync(commonFile) ? readFileSync(commonFile, 'utf8') : DEFAULT_BRIEF;
  options.languageBriefs = new Map();
  const languageDir = path.join(briefsDir, 'languages');
  if (existsSync(languageDir)) {
    for (const name of readdirSync(languageDir).filter((file) => file.endsWith('.md'))) {
      options.languageBriefs.set(
        path.basename(name, '.md'),
        readFileSync(path.join(languageDir, name), 'utf8'),
      );
    }
  }
  console.log(`briefs: ${options.languageBriefs.size} language notes from ${path.relative(root, briefsDir) || briefsDir}`);
  mkdirSync(options.out, { recursive: true });

  console.log(`${batches.length} batch(es) -> ${options.out} (${options.concurrency} at a time)`);
  const work = collectWork(batches, options);
  if (!work.length) {
    console.log('nothing to do');
    return;
  }
  if (options.dryRun) {
    console.log(options.common);
    console.log('\n---\n');
    const first = groupWork(work, options.group)[0];
    console.log(
      first.length === 1
        ? buildPrompt(first[0].item, first[0].languages, options.languageBriefs)
        : buildGroupPrompt(first.map((entry) => entry.item), first[0].languages, options.languageBriefs),
    );
    return;
  }
  const groups = groupWork(work, options.group);
  const askTimeout = Math.min(options.timeoutMs * Math.max(1, options.group), MAX_ASK_TIMEOUT_MS);
  if (options.group > 1) {
    console.log(`${groups.length} prompt(s) of up to ${options.group} problem(s) for ${work.length} item(s)`);
    console.log(`per-prompt deadline ${askTimeout} ms`);
  }
  const session = await createGeminiSession({ cdp: options.cdp, tabs: options.tabs, timeoutMs: askTimeout });
  options.ask = session.ask;
  try {
    const totals = await runWork(groups, options, work.length);
    console.log(`\n${totals.written} solutions written, ${totals.failed} failed, ${totals.items} items attempted`);
    if (totals.failed) process.exitCode = 1;
  } finally {
    await session.close();
  }
}

const invokedDirectly =
  process.argv[1] !== undefined && pathToFileURL(process.argv[1]).href === import.meta.url;

if (invokedDirectly) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
}

export { buildGroupPrompt, buildPrompt, groupWork, parseFencedAnswer, parseGroupAnswer, parseOne };
