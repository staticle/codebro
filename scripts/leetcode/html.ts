/**
 * Statement HTML -> playground markdown.
 *
 * doocs stores LeetCode's English statement as HTML (`content_en`). The problem
 * panel renders a small markdown subset, so the statement is converted to that
 * subset: paragraphs, emphasis, inline code, lists, fenced code, links and
 * images. Examples and constraints are pulled out separately because the panel
 * renders examples itself and constraints live in the problem's `extra`.
 */
import { parseHTML } from 'linkedom';

interface DomNode {
  nodeType: number;
  textContent: string | null;
  childNodes: ArrayLike<DomNode>;
  parentNode: DomNode | null;
  tagName?: string;
  getAttribute?(name: string): string | null;
  querySelectorAll?(selector: string): ArrayLike<DomNode>;
  remove?(): void;
}

interface DomDocument extends DomNode {
  body: DomNode;
  querySelectorAll(selector: string): ArrayLike<DomNode>;
}

interface Statement {
  description: string;
  examples: { input: string; output: string; explanation?: string }[];
  constraints: string[];
  /** Constraint lines as markdown (inline code kept), for the description. */
  constraintMarkdown: string[];
}

const TEXT_NODE = 3;
const ELEMENT_NODE = 1;

/** Collapses runs of whitespace the way HTML rendering does. */
function clean(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

/** Reads a node's plain text, including descendants. */
function textOf(node: DomNode): string {
  return clean(node.textContent ?? '');
}

/** Inline markdown for a node's children, keeping single spaces between nodes. */
function inlineMarkdown(node: DomNode): string {
  const parts: string[] = [];
  for (const child of Array.from(node.childNodes)) parts.push(nodeMarkdown(child));
  return parts.join('');
}

/** Wraps inline content only when it has text. */
function wrap(inner: string, before: string, after = before): string {
  const trimmed = inner.trim();
  return trimmed ? `${before}${trimmed}${after}` : '';
}

/** Resolves an image/link target against the statement's base URL. */
function resolveUrl(raw: string | null, base: string): string {
  if (!raw) return '';
  if (/^[a-z]+:/i.test(raw) || raw.startsWith('//')) return raw;
  try {
    if (raw.startsWith('/')) return `${new URL(base).origin}${raw}`;
    return new URL(raw, base).href;
  } catch {
    return raw;
  }
}

/** Markdown for a fenced code block. */
function codeBlock(text: string): string {
  const body = text.replace(/\s+$/, '');
  return body ? `\n\n\`\`\`\n${body}\n\`\`\`\n\n` : '';
}

/** Markdown for a list, keeping nesting flat enough for the panel. */
function listMarkdown(node: DomNode, ordered: boolean): string {
  const items = Array.from(node.childNodes).filter(
    (child) => child.tagName?.toLowerCase() === 'li',
  );
  const lines = items.map((item, index) => {
    const marker = ordered ? `${index + 1}.` : '-';
    const body = inlineMarkdown(item).replace(/\s+/g, ' ').trim();
    return `${marker} ${body}`;
  });
  return lines.length ? `\n\n${lines.join('\n')}\n\n` : '';
}

/** Markdown for a table: header row plus body rows. */
function tableMarkdown(node: DomNode): string {
  const rows = Array.from(node.querySelectorAll?.('tr') ?? []);
  if (!rows.length) return '';
  const cells = rows.map((row) =>
    Array.from(row.querySelectorAll?.('th, td') ?? []).map((cell) =>
      inlineMarkdown(cell).replace(/\s+/g, ' ').trim(),
    ),
  );
  const width = Math.max(...cells.map((row) => row.length));
  const line = (row: string[]): string =>
    `| ${Array.from({ length: width }, (_, index) => row[index] ?? '').join(' | ')} |`;
  const [head, ...body] = cells;
  return `\n\n${line(head)}\n| ${Array.from({ length: width }, () => '---').join(' | ')} |\n${body
    .map(line)
    .join('\n')}\n\n`;
}

/** One node's markdown, dispatching on its tag. */
function nodeMarkdown(node: DomNode, base = ''): string {
  if (node.nodeType === TEXT_NODE) return (node.textContent ?? '').replace(/\s+/g, ' ');
  if (node.nodeType !== ELEMENT_NODE) return '';
  const tag = node.tagName?.toLowerCase() ?? '';
  switch (tag) {
    case 'p':
    case 'div':
    case 'section':
    case 'blockquote':
      return `\n\n${inlineMarkdown(node).trim()}\n\n`;
    case 'strong':
    case 'b':
      return wrap(inlineMarkdown(node), '**');
    case 'em':
    case 'i':
      return wrap(inlineMarkdown(node), '*');
    case 'code':
      return `\`${codeText(node)}\``;
    case 'sup':
      return `^${(node.textContent ?? '').trim()}`;
    case 'sub':
      return `_${(node.textContent ?? '').trim()}_`;
    case 'br':
      return '\n';
    case 'ul':
      return listMarkdown(node, false);
    case 'ol':
      return listMarkdown(node, true);
    case 'pre':
      return codeBlock(node.textContent ?? '');
    case 'img': {
      const src = resolveUrl(node.getAttribute?.('src') ?? null, base);
      const alt = clean(node.getAttribute?.('alt') ?? '');
      return src ? `![${alt}](${src})` : '';
    }
    case 'a': {
      const href = resolveUrl(node.getAttribute?.('href') ?? null, base);
      const label = inlineMarkdown(node).trim();
      return href && label && !href.startsWith('#') ? `[${label}](${href})` : label;
    }
    case 'table':
      return tableMarkdown(node);
    case 'hr':
      return '\n\n---\n\n';
    default:
      return inlineMarkdown(node);
  }
}

/** Literal text of an inline `<code>` node, keeping superscripts readable. */
function codeText(node: DomNode): string {
  return Array.from(node.childNodes)
    .map((child) => {
      const tag = child.tagName?.toLowerCase();
      if (tag === 'sup') return `^${(child.textContent ?? '').trim()}`;
      if (tag === 'sub') return `_${(child.textContent ?? '').trim()}`;
      return child.textContent ?? '';
    })
    .join('')
    .trim();
}

/** Normalizes blank lines and stray spaces outside fenced code blocks. */
function tidy(markdown: string): string {
  return markdown
    .split(/(```[\s\S]*?```)/g)
    .map((part) =>
      part.startsWith('```')
        ? part
        : part
            .replace(/\r/g, '')
            .replace(/[ \t]+\n/g, '\n')
            .replace(/[ \t]{2,}/g, ' ')
            .replace(/\n{3,}/g, '\n\n'),
    )
    .join('')
    .trim();
}

/** Statement labels in both the English and Chinese problem sets. */
const INPUT_LABEL = '(?:Input|输入)';
const OUTPUT_LABEL = '(?:Output|输出)';
const EXPLANATION_LABEL = '(?:Explanation|解释|说明)';
const EXAMPLE_LABEL = '(?:Example|示例)';
const CONSTRAINTS_LABEL = '(?:Constraints|限制|提示|Note)';
/**
 * A label ends at a colon or at the end of its line. Modern `<pre>` blocks
 * write the label as a bare `<strong>Input</strong>`, with no colon.
 */
const LABEL_END = '(?:\\s*[:：]|\\s*$)';

/** Splits `Input:`/`Output:`/`Explanation:` text into one example. */
function exampleFromLines(text: string): Statement['examples'][number] | undefined {
  const lines = text.split('\n').map((line) => line.trim());
  const inputIndex = lines.findIndex((line) => new RegExp(`^${INPUT_LABEL}${LABEL_END}`, 'i').test(line));
  const outputIndex = lines.findIndex((line) => new RegExp(`^${OUTPUT_LABEL}${LABEL_END}`, 'i').test(line));
  if (inputIndex < 0 || outputIndex < 0) return undefined;
  const label = new RegExp(`^(?:${INPUT_LABEL}|${OUTPUT_LABEL}|${EXPLANATION_LABEL})${LABEL_END}`, 'i');
  const take = (index: number): string => {
    const line = lines[index].replace(label, '');
    const extra: string[] = [];
    for (let next = index + 1; next < lines.length; next++) {
      if (label.test(lines[next])) break;
      if (lines[next]) extra.push(lines[next]);
    }
    return [line, ...extra].join(' ').trim();
  };
  const explanationIndex = lines.findIndex((line) =>
    new RegExp(`^${EXPLANATION_LABEL}\\s*[:：]?$`, 'i').test(line),
  );
  const explanation =
    explanationIndex >= 0
      ? lines
          .slice(explanationIndex)
          .join(' ')
          .replace(new RegExp(`^${EXPLANATION_LABEL}\\s*[:：]?\\s*`, 'i'), '')
          .trim()
      : undefined;
  return {
    input: take(inputIndex),
    output: take(outputIndex),
    ...(explanation ? { explanation } : {}),
  };
}

/** Examples from the modern `div.example-block` markup. */
function blockExamples(document: DomDocument): Statement['examples'] {
  const blocks = Array.from(document.querySelectorAll('div.example-block'));
  const examples: Statement['examples'] = [];
  for (const block of blocks) {
    const paragraphs = Array.from(block.querySelectorAll?.('p') ?? []);
    const find = (label: string): string | undefined => {
      const pattern = new RegExp(`^${label}\\s*[:：]`, 'i');
      const paragraph = paragraphs.find((item) => pattern.test(textOf(item)));
      if (!paragraph) return undefined;
      const io = paragraph.querySelectorAll?.('span.example-io')[0];
      if (io) return textOf(io);
      return textOf(paragraph).replace(new RegExp(`^${label}\\s*[:：]\\s*`, 'i'), '');
    };
    const input = find(INPUT_LABEL);
    const output = find(OUTPUT_LABEL);
    if (!input || !output) continue;
    const explanationPattern = new RegExp(`^${EXPLANATION_LABEL}\\s*[:：]`, 'i');
    const explanationParagraph = paragraphs.find((item) => explanationPattern.test(textOf(item)));
    let explanation = explanationParagraph
      ? textOf(explanationParagraph).replace(new RegExp(`^${EXPLANATION_LABEL}\\s*[:：]\\s*`, 'i'), '')
      : undefined;
    if (!explanation) {
      const list = block.querySelectorAll?.('ul')[0];
      if (list) explanation = textOf(list);
    }
    examples.push({ input, output, ...(explanation ? { explanation } : {}) });
  }
  return examples;
}

/** True for a `<pre>` that holds both an Input: and an Output: line. */
function isExamplePre(pre: DomNode): boolean {
  const text = pre.textContent ?? '';
  return (
    new RegExp(`${INPUT_LABEL}${LABEL_END}`, 'im').test(text) &&
    new RegExp(`${OUTPUT_LABEL}${LABEL_END}`, 'im').test(text)
  );
}

/** Examples from the classic `<pre>` markup. */
function preExamples(document: DomDocument): Statement['examples'] {
  const examples: Statement['examples'] = [];
  for (const pre of Array.from(document.querySelectorAll('pre'))) {
    if (!isExamplePre(pre)) continue;
    const example = exampleFromLines(pre.textContent ?? '');
    if (example) examples.push(example);
  }
  return examples;
}

/** True for a paragraph that only holds an `Example N:` heading. */
function isExampleHeading(node: DomNode): boolean {
  return new RegExp(`^${EXAMPLE_LABEL}\\s*\\d+\\s*[:：]?$`, 'i').test(textOf(node));
}

/** True for a paragraph that only holds `Constraints:`. */
function isConstraintHeading(node: DomNode): boolean {
  return new RegExp(`^${CONSTRAINTS_LABEL}\\s*[:：]?$`, 'i').test(textOf(node));
}

/** True for an empty paragraph (`&nbsp;`). */
function isBlankParagraph(node: DomNode): boolean {
  return !textOf(node).replace(/ /g, '').trim();
}

/**
 * Examples written as a run of paragraphs:
 *
 *   <p><strong>Example 1:</strong></p>
 *   <p><strong>Input:</strong> <code>nums = [2,7], target = 9</code></p>
 *   <p><strong>Output:</strong> <code>[0,1]</code></p>
 */
function paragraphExamples(document: DomDocument): Statement['examples'] {
  const paragraphs = Array.from(document.querySelectorAll('p'));
  const examples: Statement['examples'] = [];
  let current: { input?: string; output?: string; explanation?: string[] } | null = null;
  let inExplanation = false;
  const flush = (): void => {
    if (current?.input && current.output) {
      const explanation = current.explanation?.join(' ').trim();
      examples.push({
        input: current.input,
        output: current.output,
        ...(explanation ? { explanation } : {}),
      });
    }
    current = null;
    inExplanation = false;
  };
  for (const paragraph of paragraphs) {
    const text = textOf(paragraph);
    if (isExampleHeading(paragraph) || isConstraintHeading(paragraph)) {
      flush();
      continue;
    }
    const input = new RegExp(`^${INPUT_LABEL}\\s*[:：]\\s*([\\s\\S]*)$`, 'i').exec(text);
    if (input) {
      if (current?.output) flush();
      current = { input: input[1].trim() };
      inExplanation = false;
      continue;
    }
    const output = new RegExp(`^${OUTPUT_LABEL}\\s*[:：]\\s*([\\s\\S]*)$`, 'i').exec(text);
    if (output && current) {
      current.output = output[1].trim();
      continue;
    }
    if (new RegExp(`^${EXPLANATION_LABEL}\\s*[:：]`, 'i').test(text) && current) {
      const rest = text.replace(new RegExp(`^${EXPLANATION_LABEL}\\s*[:：]\\s*`, 'i'), '').trim();
      current.explanation = rest ? [rest] : [];
      inExplanation = true;
      continue;
    }
    if (inExplanation && current) current.explanation?.push(text);
  }
  flush();
  return examples;
}

/** Removes example headings, example paragraph runs and the constraints block. */
function stripStatementSections(document: DomDocument): void {
  const paragraphs = Array.from(document.querySelectorAll('p'));
  let inExample = false;
  for (const paragraph of paragraphs) {
    if (isBlankParagraph(paragraph)) {
      detach(paragraph);
      continue;
    }
    if (isConstraintHeading(paragraph)) {
      inExample = false;
      detachFollowingList(paragraph);
      detach(paragraph);
      continue;
    }
    if (isExampleHeading(paragraph)) {
      inExample = true;
      detach(paragraph);
      continue;
    }
    if (inExample) detach(paragraph);
  }

  // Example paragraphs without an `Example N:` heading still belong to examples.
  const exampleLine = new RegExp(`^(?:${INPUT_LABEL}|${OUTPUT_LABEL}|${EXPLANATION_LABEL})\\s*[:：]`, 'i');
  for (const paragraph of Array.from(document.querySelectorAll('p'))) {
    if (exampleLine.test(textOf(paragraph))) detach(paragraph);
  }
}

/** Removes the list that follows a constraints heading. */
function detachFollowingList(heading: DomNode): void {
  const inside = heading.querySelectorAll?.('ul')[0] ?? heading.querySelectorAll?.('ol')[0];
  if (inside) {
    detach(inside);
    return;
  }
  let sibling = nextSibling(heading);
  while (sibling) {
    if (isList(sibling)) {
      detach(sibling);
      return;
    }
    sibling = nextSibling(sibling);
  }
}

/** True for a `<ul>` or `<ol>` node. */
function isList(node: DomNode): boolean {
  const tag = node.tagName?.toLowerCase();
  return tag === 'ul' || tag === 'ol';
}

/** Constraints from the `<strong>Constraints:</strong>` section. */
function constraintItems(document: DomDocument): { plain: string[]; markdown: string[] } {
  const heading = Array.from(document.querySelectorAll('p')).find(isConstraintHeading);
  if (!heading) return { plain: [], markdown: [] };
  const list =
    heading.querySelectorAll?.('ul')[0] ?? heading.querySelectorAll?.('ol')[0] ?? nextList(heading);
  if (!list) return { plain: [], markdown: [] };
  const markdown = Array.from(list.querySelectorAll?.('li') ?? [])
    .map((item) => inlineMarkdown(item).replace(/\s+/g, ' ').trim())
    .filter(Boolean);
  const plain = markdown.map((line) => line.replace(/`/g, ''));
  return { plain, markdown };
}

/** The next list sibling, skipping blank paragraphs. */
function nextList(node: DomNode): DomNode | null {
  let sibling = nextSibling(node);
  while (sibling) {
    if (isList(sibling)) return sibling;
    if (!isBlankParagraph(sibling)) return null;
    sibling = nextSibling(sibling);
  }
  return null;
}

/** Next element sibling, without depending on linkedom's sibling helpers. */
function nextSibling(node: DomNode): DomNode | null {
  const parent = node.parentNode;
  if (!parent) return null;
  const siblings = Array.from(parent.childNodes);
  const index = siblings.indexOf(node);
  for (let next = index + 1; next < siblings.length; next++) {
    if (siblings[next].nodeType === ELEMENT_NODE) return siblings[next];
  }
  return null;
}

/** Removes a node from its parent when the parent supports it. */
function detach(node: DomNode): void {
  if (node.remove) {
    node.remove();
    return;
  }
  const parent = node.parentNode;
  if (!parent) return;
  const siblings = Array.from(parent.childNodes) as DomNode[];
  const index = siblings.indexOf(node);
  if (index >= 0) siblings.splice(index, 1);
}

/** De-duplicates examples by their input text. */
function uniqueExamples(examples: Statement['examples']): Statement['examples'] {
  const seen = new Set<string>();
  return examples.filter((example) => {
    if (seen.has(example.input)) return false;
    seen.add(example.input);
    return true;
  });
}

/**
 * Parses one statement: markdown description, examples and constraints.
 *
 * Example blocks and the constraints section are removed from the description
 * because the panel renders them separately. Callers that show the statement
 * as written (lesson reading) pass `keepSections` to leave them in place.
 */
export function parseStatement(
  html: string,
  base: string,
  { keepSections = false }: { keepSections?: boolean } = {},
): Statement {
  const { document } = parseHTML(`<html><body>${html}</body></html>`) as unknown as {
    document: DomDocument;
  };
  const examples = uniqueExamples([
    ...blockExamples(document),
    ...preExamples(document),
    ...paragraphExamples(document),
  ]);
  const constraints = constraintItems(document);

  if (!keepSections) {
    for (const block of Array.from(document.querySelectorAll('div.example-block'))) detach(block);
    for (const pre of Array.from(document.querySelectorAll('pre'))) {
      if (isExamplePre(pre)) detach(pre);
    }
    stripStatementSections(document);
  }

  const description = tidy(nodeMarkdown(document.body, base));
  return {
    description,
    examples,
    constraints: constraints.plain,
    constraintMarkdown: constraints.markdown,
  };
}
