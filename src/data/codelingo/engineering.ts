/**
 * The CodeLingo Engineering track: design patterns, systems patterns and
 * distributed algorithms, assembled from their content modules.
 */
import type { CodeLingoUnit } from '../../learn/codelingo';
import { DESIGN_PATTERN_UNITS } from './patterns';
import { SYSTEM_UNITS } from './systems';

/** The Engineering Roadmap's units, in learning order. */
export const ENGINEERING_UNITS: CodeLingoUnit[] = [...DESIGN_PATTERN_UNITS, ...SYSTEM_UNITS];
