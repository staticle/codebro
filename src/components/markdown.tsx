/**
 * The app's markdown renderer: the small subset used by problem statements,
 * lesson bodies and notes. Inline tokens (code, math, images, emphasis) are
 * parsed by hand; blocks are paragraphs, headings, lists, rules and fenced
 * code, with an optional renderer for code fences so lessons can show
 * read-only CodeMirror.
 */
import { Box, Typography, type SxProps, type Theme } from '@mui/material';
import { Fragment, useEffect, useRef, type ReactNode } from 'react';
import { colors } from '../theme';

const MONO = '"JetBrains Mono", "Fira Code", "SF Mono", Menlo, Consolas, monospace';

export const inlineCodeSx = {
  fontFamily: MONO,
  fontSize: '0.92em',
  backgroundColor: colors.codeInline,
  color: colors.text,
  px: 0.6,
  py: 0.15,
  borderRadius: '4px',
  whiteSpace: 'pre-wrap',
} as const;

interface MarkdownToken {
  node: ReactNode;
  next: number;
}

interface DelimitedMatch {
  content: string;
  next: number;
}

function matchCode(text: string, index: number): MarkdownToken | null {
  if (text[index] !== '`') return null;
  const end = text.indexOf('`', index + 1);
  if (end <= index + 1) return null;
  return {
    node: (
      <Box component="code" sx={inlineCodeSx}>
        {text.slice(index + 1, end)}
      </Box>
    ),
    next: end + 1,
  };
}

function matchDelimited(text: string, index: number, marker: string): DelimitedMatch | null {
  if (!text.startsWith(marker, index)) return null;
  const start = index + marker.length;
  const end = text.indexOf(marker, start);
  if (end <= start) return null;
  return { content: text.slice(start, end), next: end + marker.length };
}

function matchEmphasis(text: string, index: number): MarkdownToken | null {
  const bold = matchDelimited(text, index, '**');
  if (bold) return { node: <strong>{renderRich(bold.content)}</strong>, next: bold.next };
  const italic = matchDelimited(text, index, '*');
  if (italic) return { node: <em>{renderRich(italic.content)}</em>, next: italic.next };
  return null;
}

/** `[label](url)` renders as a link; external targets open in a new tab. */
function matchLink(text: string, index: number): MarkdownToken | null {
  if (text[index] !== '[') return null;
  const labelEnd = text.indexOf('](', index + 1);
  if (labelEnd < 0) return null;
  const label = text.slice(index + 1, labelEnd);
  // Bracket notation before an image (`A[i][j] ... ![](url)`) is not a link
  // label: matching it would swallow the image.
  if (/[[\]\n]/.test(label)) return null;
  const end = text.indexOf(')', labelEnd + 2);
  if (end < 0) return null;
  const href = text.slice(labelEnd + 2, end).trim();
  if (!label || !href) return null;
  const external = /^(?:https?:)?\/\//i.test(href);
  return {
    node: (
      <Box
        component="a"
        href={href}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
        sx={{
          color: colors.blue,
          textDecoration: 'underline',
          textUnderlineOffset: '2px',
          '&:hover': { color: colors.sky },
        }}
      >
        {renderRich(label)}
      </Box>
    ),
    next: end + 1,
  };
}

/** `![alt](url)` renders as a block image. */
function matchImage(text: string, index: number): MarkdownToken | null {
  if (!text.startsWith('![', index)) return null;
  const label = text.indexOf('](', index + 2);
  if (label < 0) return null;
  const end = text.indexOf(')', label + 2);
  if (end < 0) return null;
  const alt = text.slice(index + 2, label);
  const src = text.slice(label + 2, end);
  return {
    node: (
      <Box
        component="img"
        src={src}
        alt={alt}
        loading="lazy"
        sx={{ display: 'block', maxWidth: '100%', height: 'auto', my: 1, borderRadius: '8px' }}
      />
    ),
    next: end + 1,
  };
}

/**
 * One `$...$` / `$$...$$` span. KaTeX is a third-party bundle only a few
 * statements ever need, so the renderer and its stylesheet load on demand and
 * the span fills in when they arrive; a render error falls back to the literal
 * source, exactly like the synchronous renderer's catch did.
 */
function KaTeXSpan({ source, display }: { source: string; display: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let active = true;
    void Promise.all([import('katex'), import('katex/dist/katex.min.css')]).then(([{ default: katex }]) => {
      if (!active || !ref.current) return;
      try {
        ref.current.innerHTML = katex.renderToString(source, {
          displayMode: display,
          throwOnError: false,
        });
      } catch {
        ref.current.textContent = display ? `$$${source}$$` : `$${source}$`;
      }
    });
    return () => {
      active = false;
    };
  }, [source, display]);
  return (
    <Box
      component="span"
      ref={ref}
      aria-label={source}
      sx={display ? { display: 'block', my: 1, overflowX: 'auto' } : undefined}
    />
  );
}

/** `$...$` and `$$...$$` render with KaTeX; code spans are matched first. */
function matchMath(text: string, index: number): MarkdownToken | null {
  if (text[index] !== '$') return null;
  const display = text.startsWith('$$', index);
  const marker = display ? '$$' : '$';
  const start = index + marker.length;
  const end = text.indexOf(marker, start);
  if (end <= start) return null;
  const source = text.slice(start, end);
  if (!source.trim()) return null;
  return { node: <KaTeXSpan source={source} display={display} />, next: end + marker.length };
}

function matchToken(text: string, index: number): MarkdownToken | null {
  return (
    matchImage(text, index) ??
    matchLink(text, index) ??
    matchCode(text, index) ??
    matchMath(text, index) ??
    matchEmphasis(text, index)
  );
}

function flushBuffer(nodes: ReactNode[], buffer: string): string {
  if (!buffer) return buffer;
  nodes.push(buffer);
  return '';
}

/** Renders inline markdown (code, math, images, emphasis). */
export function renderRich(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let buffer = '';
  let index = 0;

  while (index < text.length) {
    const token = matchToken(text, index);
    if (!token) {
      buffer += text[index];
      index += 1;
      continue;
    }
    buffer = flushBuffer(nodes, buffer);
    nodes.push(<Fragment key={index}>{token.node}</Fragment>);
    index = token.next;
  }
  flushBuffer(nodes, buffer);
  return nodes;
}

/** One list block (`- item` or `1. item`) rendered as a real list. */
function MarkdownList({ lines, ordered }: { lines: string[]; ordered: boolean }) {
  const items = lines.map((line) => line.replace(ordered ? /^\d+\.\s+/ : /^[-*]\s+/, ''));
  return (
    <Box
      component={ordered ? 'ol' : 'ul'}
      sx={{ m: 0, mb: 1.25, pl: 2.5, color: colors.textSecondary, fontSize: 13, lineHeight: 1.8 }}
    >
      {items.map((item, index) => (
        <li key={index}>{renderRich(item)}</li>
      ))}
    </Box>
  );
}

/** Heading sizes for the block renderer. */
const HEADING_SX: Record<number, { fontSize: number; mt: number; mb: number }> = {
  1: { fontSize: 18, mt: 2, mb: 1.25 },
  2: { fontSize: 16, mt: 2, mb: 1 },
  3: { fontSize: 14.5, mt: 1.75, mb: 0.75 },
  4: { fontSize: 13.5, mt: 1.5, mb: 0.75 },
  5: { fontSize: 13, mt: 1.25, mb: 0.5 },
  6: { fontSize: 12.5, mt: 1.25, mb: 0.5 },
};

/** True for a block that is a pipe table (a header row, a `---` row, then rows). */
function isTableBlock(lines: string[]): boolean {
  if (lines.length < 2 || !lines[0].trim().startsWith('|')) return false;
  return lines[1].split('|').every((cell) => !cell.trim() || /^:?-{3,}:?$/.test(cell.trim()));
}

/** One cell row of a pipe table. */
function tableCells(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map((cell) => cell.trim());
}

/** A pipe table from the source markdown as a real table. */
function MarkdownTable({ lines }: { lines: string[] }) {
  const [head, , ...body] = lines.map(tableCells);
  const cellSx = {
    p: 1,
    borderBottom: `1px solid ${colors.borderSubtle}`,
    verticalAlign: 'top',
    textAlign: 'left',
  } as const;
  return (
    <Box
      component="table"
      sx={{ width: '100%', borderCollapse: 'collapse', mb: 1.5, fontSize: 12.5, lineHeight: 1.6 }}
    >
      <Box component="thead">
        <Box component="tr">
          {head.map((cell, index) => (
            <Box
              component="th"
              key={index}
              sx={{ ...cellSx, color: colors.text, fontWeight: 700, borderBottomColor: colors.border }}
            >
              {renderRich(cell)}
            </Box>
          ))}
        </Box>
      </Box>
      <Box component="tbody">
        {body.map((row, rowIndex) => (
          <Box component="tr" key={rowIndex}>
            {row.map((cell, cellIndex) => (
              <Box component="td" key={cellIndex} sx={{ ...cellSx, color: colors.textSecondary }}>
                {renderRich(cell)}
              </Box>
            ))}
          </Box>
        ))}
      </Box>
    </Box>
  );
}

/** Default fenced-code renderer, used when the caller does not customize it. */
function DefaultCode({ code, language }: { code: string; language: string }) {
  return (
    <Box
      component="pre"
      sx={{
        m: 0,
        mb: 1.25,
        p: 1.25,
        overflowX: 'auto',
        borderRadius: '8px',
        fontSize: 12,
        lineHeight: 1.6,
        color: colors.text,
        backgroundColor: colors.codeInline,
        fontFamily: MONO,
      }}
    >
      {code}
      {language ? '' : ''}
    </Box>
  );
}

export interface MarkdownProps {
  text: string;
  /** Custom renderer for fenced code blocks (lessons, notes). */
  renderCode?(code: string, language: string): ReactNode;
  /** Applied to the outer box. */
  sx?: SxProps<Theme>;
}

/**
 * A heading line inside a block, with the lines around it rendered as their
 * own blocks: in markdown a heading interrupts a paragraph.
 */
function MarkdownHeading({ lines, headingIndex }: { lines: string[]; headingIndex: number }) {
  const heading = /^\s*(#{1,6})\s+(.+)$/.exec(lines[headingIndex]);
  if (!heading) return null;
  const level = heading[1].length;
  const style = HEADING_SX[level] ?? HEADING_SX[6];
  const before = lines.slice(0, headingIndex).join('\n').trim();
  const after = lines.slice(headingIndex + 1).join('\n').trim();
  return (
    <>
      {before ? <Markdown text={before} /> : null}
      <Typography
        component={`h${level}` as 'h1'}
        sx={{
          fontSize: style.fontSize,
          fontWeight: 700,
          mt: style.mt,
          mb: style.mb,
          color: colors.text,
        }}
      >
        {renderRich(heading[2])}
      </Typography>
      {after ? <Markdown text={after} /> : null}
    </>
  );
}

/** Renders the block subset statements, lessons and notes use. */
export function Markdown({ text, renderCode, sx }: MarkdownProps) {
  const blocks = text.split(/\n{2,}/);
  return (
    <Box sx={sx}>
      {blocks.map((block, index) => {
        const trimmed = block.trim();
        if (!trimmed) return null;
        if (trimmed.startsWith('```')) {
          const language = /^```([^\n]*)/.exec(trimmed)?.[1]?.trim() ?? '';
          const code = trimmed.replace(/^```[^\n]*\n?/, '').replace(/\n?```$/, '');
          return (
            <Fragment key={index}>
              {renderCode ? renderCode(code, language) : <DefaultCode code={code} language={language} />}
            </Fragment>
          );
        }
        const blockLines = trimmed.split('\n');
        if (isTableBlock(blockLines)) {
          return <MarkdownTable key={index} lines={blockLines} />;
        }
        const headingIndex = blockLines.findIndex((line) => /^\s*#{1,6}\s+/.test(line));
        if (headingIndex >= 0) {
          return <MarkdownHeading key={index} lines={blockLines} headingIndex={headingIndex} />;
        }
        if (/^(-{3,}|\*{3,})$/.test(trimmed)) {
          return (
            <Box key={index} sx={{ borderTop: `1px solid ${colors.border}`, my: 1.5 }} />
          );
        }
        const lines = trimmed.split('\n');
        if (lines.every((line) => /^[-*]\s+/.test(line.trim()))) {
          return <MarkdownList key={index} lines={lines.map((line) => line.trim())} ordered={false} />;
        }
        if (lines.every((line) => /^\d+\.\s+/.test(line.trim()))) {
          return <MarkdownList key={index} lines={lines.map((line) => line.trim())} ordered />;
        }
        return (
          <Typography
            key={index}
            component="p"
            sx={{ m: 0, mb: 1.25, fontSize: 13, lineHeight: 1.8, color: colors.textSecondary }}
          >
            {renderRich(trimmed)}
          </Typography>
        );
      })}
    </Box>
  );
}
