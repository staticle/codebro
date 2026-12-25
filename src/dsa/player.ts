/**
 * The DSA step player: one reducer over the timeline, mirroring the
 * CodeLingoLesson quiz reducer pattern.
 *
 * Running an operation appends its steps as a new opId group and autoplays
 * from its first step. Undo (the UBC tool's `UndoFunctions`) truncates the
 * timeline back to the previous operation boundary. Because every step is a
 * full scene snapshot, stepping backwards is just an index move.
 */
import { useEffect, useReducer } from 'react';
import type { DsaStep } from './types';

export interface DsaPlayerState {
  timeline: DsaStep[];
  index: number;
  playing: boolean;
  speed: number;
}

export type DsaAction =
  | { type: 'run'; steps: DsaStep[] }
  | { type: 'undo' }
  | { type: 'toggle' }
  | { type: 'fwd' }
  | { type: 'back' }
  | { type: 'end' }
  | { type: 'rewind' }
  | { type: 'reset' }
  | { type: 'speed'; speed: number }
  | { type: 'advance' };

/** Milliseconds per step at 1×. */
const BASE_MS = 650;

export const SPEEDS = [0.5, 1, 2, 4] as const;

/** Append `steps` as a fresh opId group and return the timeline to play from. */
function appendOp(timeline: DsaStep[], steps: DsaStep[]): { timeline: DsaStep[]; index: number } {
  const opId = (timeline[timeline.length - 1]?.opId ?? 0) + 1;
  return { timeline: [...timeline, ...steps.map((step) => ({ ...step, opId }))], index: timeline.length };
}

/** Index of the last step belonging to an operation before `currentOp`. */
function previousOpIndex(timeline: DsaStep[], from: number): number {
  const currentOp = timeline[from]?.opId ?? 0;
  for (let index = from; index >= 0; index -= 1) {
    if (timeline[index].opId < currentOp) return index;
  }
  return 0;
}

/** Index of the first step of the operation containing `from` (UBC's skip-back target). */
function opStartIndex(timeline: DsaStep[], from: number): number {
  const currentOp = timeline[from]?.opId ?? 0;
  let start = from;
  while (start > 0 && timeline[start - 1].opId === currentOp) start -= 1;
  return start;
}

function runOp(state: DsaPlayerState, steps: DsaStep[]): DsaPlayerState {
  if (steps.length === 0) return state;
  return { ...state, ...appendOp(state.timeline, steps), playing: true };
}

function undoToPreviousOp(state: DsaPlayerState): DsaPlayerState {
  if ((state.timeline[state.index]?.opId ?? 0) === 0) return { ...state, playing: false };
  const cut = previousOpIndex(state.timeline, state.index);
  return { ...state, timeline: state.timeline.slice(0, cut + 1), index: cut, playing: false };
}

function togglePlay(state: DsaPlayerState): DsaPlayerState {
  if (state.playing) return { ...state, playing: false };
  // Play from the end restarts the timeline, like a media player.
  return { ...state, playing: true, index: state.index >= state.timeline.length - 1 ? 0 : state.index };
}

function advanceStep(state: DsaPlayerState): DsaPlayerState {
  const next = state.index + 1;
  if (next >= state.timeline.length) return { ...state, playing: false };
  return { ...state, index: next };
}

export function dsaReducer(state: DsaPlayerState, action: DsaAction): DsaPlayerState {
  switch (action.type) {
    case 'run':
      return runOp(state, action.steps);
    case 'undo':
      return undoToPreviousOp(state);
    case 'toggle':
      return togglePlay(state);
    case 'fwd':
      return { ...state, index: Math.min(state.timeline.length - 1, state.index + 1), playing: false };
    case 'back':
      return { ...state, index: Math.max(0, state.index - 1), playing: false };
    // UBC's Skip Forward / Skip Back: drain to the end, or rewind the current
    // operation to its first step without discarding anything.
    case 'end':
      return { ...state, index: state.timeline.length - 1, playing: false };
    case 'rewind':
      return { ...state, index: opStartIndex(state.timeline, state.index), playing: false };
    // UBC's per-page Reset: jump back to the very first step and stop.
    case 'reset':
      return { ...state, index: 0, playing: false };
    case 'speed':
      return { ...state, speed: action.speed };
    case 'advance':
      return advanceStep(state);
  }
}

export function useDsaPlayer(initial: DsaStep) {
  const [state, dispatch] = useReducer(dsaReducer, {
    timeline: [initial],
    index: 0,
    playing: false,
    speed: 1,
  } satisfies DsaPlayerState);

  // The timer only schedules while playing; reaching the last step clears
  // `playing` in the reducer, which stops the effect.
  useEffect(() => {
    if (!state.playing || state.index >= state.timeline.length - 1) return undefined;
    const timer = setTimeout(() => dispatch({ type: 'advance' }), BASE_MS / state.speed);
    return () => clearTimeout(timer);
  }, [state.playing, state.index, state.speed, state.timeline.length]);

  return [state, dispatch] as const;
}

/** Space plays/pauses, arrows step, `u`/Backspace undoes, `r` resets to the start. */
export function useDsaKeyboard(dispatch: (action: DsaAction) => void) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      if (event.key === ' ') {
        event.preventDefault();
        dispatch({ type: 'toggle' });
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        dispatch({ type: 'fwd' });
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        dispatch({ type: 'back' });
      } else if (event.key === 'u' || event.key === 'Backspace') {
        event.preventDefault();
        dispatch({ type: 'undo' });
      } else if (event.key === 'r') {
        event.preventDefault();
        dispatch({ type: 'reset' });
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dispatch]);
}