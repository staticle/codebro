/**
 * Line-range validation for debug backends that have no executable-line table.
 *
 * A breakpoint outside the launched document can never be hit, so reporting it
 * as rejected is always correct. Adapters that do know their executable lines
 * (a compiled hook table, a statement map) should verify against those instead:
 * this is the floor, not the goal.
 */
import type { Breakpoint } from '../../../types';
import type { DapBreakpoint } from '../protocol';

/** Whether `line` exists in `code` (1-based; an empty source has one line). */
export function lineInsideProgram(code: string, line: number): boolean {
  if (!Number.isInteger(line) || line < 1) return false;
  let lines = 1;
  for (let index = 0; index < code.length; index += 1) {
    if (code.charCodeAt(index) === 10) lines += 1;
  }
  return line <= lines;
}

/**
 * The DAP verdict for one requested breakpoint when only the source text is
 * known. Before launch the source is unknown: stay optimistic and let the
 * post-launch re-send report the real verdict.
 */
export function verifySourceLine(
  code: string,
  line: number,
): { verified: boolean; line: number; message?: string } {
  const verified = code.length === 0 || lineInsideProgram(code, line);
  return {
    verified,
    line,
    ...(verified ? {} : { message: `Line ${line} is outside the program` }),
  };
}

/**
 * Verdicts for breakpoints requested for a file this adapter does not run, or
 * null when they target the launched file.
 */
export function rejectOtherFile(
  file: string,
  launchedFile: string,
  breakpoints: readonly Breakpoint[],
): DapBreakpoint[] | null {
  if (file === launchedFile) return null;
  return breakpoints.map((breakpoint) => ({
    verified: false,
    line: breakpoint.line,
    message: `Breakpoints are only supported in ${launchedFile}`,
  }));
}
