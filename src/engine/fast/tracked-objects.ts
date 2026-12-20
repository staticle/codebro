/**
 * Tracked-object plumbing shared by the AtomVM workers (Elixir and Erlang).
 *
 * Values crossing the BEAM/JS boundary stay alive in a per-module table until
 * the guest releases them. Both workers keep that table the same way; only the
 * tracked-value class differs, so callers pass an accessor for it.
 */

interface TrackedEntry {
  key: number;
  value: unknown;
}

/** Stores a value in the tracked table (reusing a tracked entry's key) and returns the key. */
export function trackObject(
  host: { trackedObjectsMap: Map<number, unknown>; nextTrackedObjectKey(): number },
  value: unknown,
  entryOf: (value: unknown) => TrackedEntry | undefined,
): number {
  const entry = entryOf(value);
  if (entry) {
    host.trackedObjectsMap.set(entry.key, entry.value);
    return entry.key;
  }
  const key = host.nextTrackedObjectKey();
  host.trackedObjectsMap.set(key, value);
  return key;
}

/** Builds the `onGetTrackedObjects` callback: serialize each tracked value by key. */
export function serializeTrackedObjects(host: {
  trackedObjectsMap: Map<number, unknown>;
  serialize(value: unknown): string;
}): (keys: number[]) => string[] {
  return (keys) => keys.map((key) => host.serialize(host.trackedObjectsMap.get(key)));
}
