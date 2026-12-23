import type { DebugSessionState } from '../../types';

/**
 * Shared snapshot/subscription plumbing for debug clients. Subclasses mutate
 * their session through `patch`, which always produces a fresh immutable
 * snapshot and notifies every subscriber.
 */
export abstract class DebugSessionEmitter {
  private readonly listeners = new Set<(state: DebugSessionState) => void>();

  protected current: DebugSessionState = {
    status: 'idle',
    frames: [],
    variables: [],
    console: [],
    breakpoints: [],
  };

  state(): DebugSessionState {
    return this.current;
  }

  subscribe(listener: (state: DebugSessionState) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  protected patch(patch: Partial<DebugSessionState>): void {
    const next: DebugSessionState = {
      ...this.current,
      ...patch,
      // Keep the identity of untouched arrays so subscribers can use them as
      // cheap change signals (for example React effect dependencies).
      frames: patch.frames ? [...patch.frames] : this.current.frames,
      variables: patch.variables ? [...patch.variables] : this.current.variables,
      console: patch.console ? [...patch.console] : this.current.console,
    };
    // Each notification receives a fresh snapshot; previous snapshots are
    // never mutated so subscribers can keep them safely.
    this.current = Object.freeze(next);
    for (const listener of this.listeners) listener(this.current);
  }
}
