/**
 * The DSA visualisation step protocol.
 *
 * Merged from two reference visualisers: the UBC/USF canvas tool records a
 * declarative command list per algorithm and replays it through one player,
 * while the paudefclasspy site pairs each structure with a tutorial and
 * operation code snippets. Here the "command list" is a list of full scene
 * snapshots: every step carries the whole object list, so stepping backwards,
 * undoing an operation and replaying at any speed are all index moves.
 *
 * Generators resolve all geometry (tree layouts, bar heights, node positions)
 * so the renderers stay dumb: they only draw what a step describes, keyed by
 * object id, and CSS transitions supply the motion.
 */

/** Semantic tints a renderer maps to theme colours; `null` means "no tint". */
export type DsaHighlight = 'accent' | 'green' | 'red' | 'gold' | 'purple' | null;

export interface DsaObject {
  id: string;
  kind: 'rect' | 'circle' | 'line' | 'text';
  /** Top-left for rect/text, centre for circle, start point for line. */
  x: number;
  y: number;
  w: number;
  h: number;
  /** End point for `line` objects. */
  x2?: number;
  y2?: number;
  label?: string;
  /** Explicit CSS colour; ignored when `highlight` is set. */
  fill?: string;
  stroke?: string;
  highlight?: DsaHighlight;
}

/** One frame of an operation: the whole scene plus the caption to narrate it. */
export interface DsaStep {
  objects: DsaObject[];
  caption: string;
  /** Assigned when the step is appended to a timeline; 0 is the initial scene. */
  opId: number;
}

/** A radio group the workspace offers above the operation buttons. */
export interface DsaOptionGroup {
  id: string;
  label: string;
  choices: { id: string; label: string }[];
}

/** Group id → chosen choice id, covering every group the spec declares. */
export type DsaOptions = Record<string, string>;

/**
 * One input control the workspace offers beside the operation buttons, UBC
 * style: Boyer-Moore's text and pattern fields, a recursion's `n`, an LCS pair.
 */
export interface DsaField {
  id: string;
  label: string;
  placeholder: string;
  /** Used verbatim when the user leaves the field blank. */
  fallback: string;
  /** Parse the text as numbers rather than as a string. */
  numeric?: boolean;
}

/** Field id → typed text. */
export type DsaFieldValues = Record<string, string>;

export interface DsaOperation {
  id: string;
  label: string;
  /** Shown in the operations panel while the demo runs. */
  code: string;
  language?: string;
  /**
   * Pure generator: returns the step list for this operation. `values` are the
   * custom values typed in the workspace (empty when the field is blank);
   * generators fall back to their baked demo input via `valuesOr`. `options`
   * carries the workspace's radio choices, e.g. a B-tree's max degree, and
   * `fields` the text inputs, e.g. a string algorithm's pattern.
   */
  demo(values: number[], base: DsaObject[], options: DsaOptions, fields: DsaFieldValues): DsaStep[];
}

export interface DsaQuizQuestion {
  question: string;
  options: string[];
  answer: number;
  explanation: string;
}

export interface DsaSpec {
  id: string;
  title: string;
  category: string;
  blurb: string;
  /** Operation → big-O, shown in the tutorial sidebar. */
  complexity: [string, string][];
  operations: DsaOperation[];
  quiz: DsaQuizQuestion[];
  /** Whether the operations consume typed custom values; hides the input otherwise. */
  acceptsValues?: boolean;
  /**
   * Parameterised variants of the demo, UBC-style: a B-tree's max degree, a
   * union-find's union strategy. Each entry renders as a radio group; the first
   * choice of every group is the default.
   */
  options?: DsaOptionGroup[];
  /** Text inputs the operations read, UBC-style. Blank fields use `fallback`. */
  fields?: DsaField[];
  /** The scene before any operation runs. */
  initial: DsaStep;
}

/** Read one option group's choice, falling back to the spec's first choice. */
export function optionChoice(options: DsaOptions, group: DsaOptionGroup): string {
  const chosen = options[group.id];
  return group.choices.some((choice) => choice.id === chosen) ? chosen : group.choices[0].id;
}

/** A field's text, or its fallback when the user left it blank. */
export function fieldText(fields: DsaFieldValues, field: DsaField): string {
  const typed = fields[field.id]?.trim() ?? '';
  return typed.length > 0 ? typed : field.fallback;
}

/** Split free text on whitespace and commas, keeping the finite numbers. */
export function parseNumbers(text: string): number[] {
  return text
    .split(/[\s,]+/)
    .filter((token) => token !== '')
    .map((token) => Number(token))
    .filter((value) => Number.isFinite(value));
}

/** A field's numbers, parsed from its text. */
export function fieldNumbers(fields: DsaFieldValues, field: DsaField): number[] {
  return parseNumbers(fieldText(fields, field));
}