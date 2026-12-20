/**
 * Small text helpers shared by the language harnesses.
 */

/** Escapes text so it can be embedded in a regular expression. */
export function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Splits `text` on `separator` at bracket depth zero, so commas inside
 * generics, arrays and tuples stay with their type.
 */
export function splitTopLevel(text: string, separator: string): string[] {
  const parts: string[] = [];
  const openings = '([{<';
  const closings = ')]}>';
  let depth = 0;
  let current = '';
  for (const char of text) {
    if (openings.includes(char)) depth += 1;
    if (closings.includes(char) && depth > 0) depth -= 1;
    if (char === separator && depth === 0) {
      parts.push(current);
      current = '';
      continue;
    }
    current += char;
  }
  parts.push(current);
  return parts;
}

/** Splits a comma-separated type list, trimming and dropping empty parts. */
export function splitCommaList(text: string): string[] {
  return splitTopLevel(text, ',')
    .map((part) => part.trim())
    .filter(Boolean);
}

/**
 * Like `splitTopLevel`, but a separator inside a quoted string stays with the
 * string, so raw arguments such as `s = "a,b"` split into one part.
 */
export function splitTopLevelQuoted(text: string, separator = ','): string[] {
  const parts: string[] = [];
  let depth = 0;
  let quote = '';
  let start = 0;
  for (let index = 0; index < text.length; index++) {
    const char = text[index];
    if (quote) {
      if (char === '\\') index++;
      else if (char === quote) quote = '';
      continue;
    }
    if (char === '"' || char === "'") quote = char;
    else if ('([{<'.includes(char)) depth++;
    else if (')]}>'.includes(char)) depth--;
    else if (char === separator && depth === 0) {
      parts.push(text.slice(start, index));
      start = index + 1;
    }
  }
  parts.push(text.slice(start));
  return parts.map((part) => part.trim()).filter(Boolean);
}
