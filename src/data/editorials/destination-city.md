`paths[i] = [a, b]` is a directed edge from `a` to `b`, and the whole graph is a single line with no cycle, so exactly one city has no outgoing edge. Return that city. Following each chain from its start is the naive trap: paths arrive in arbitrary order, and a chain walk is quadratic and easy to get wrong. The property that actually identifies the destination is simpler - it is the only city that appears as a target and never as a source.

## Approach

1. Put every `a` from the paths into a hash set `sources` - the cities with at least one outgoing edge.
2. Walk the paths again and return the first `b` that is not in `sources`.
3. The guarantees ensure exactly one such city exists.

```text
sources = empty set
for [a, b] in paths:
    sources.add(a)
for [a, b] in paths:
    if b not in sources:
        return b
```

In a line, every city except the last has exactly one outgoing edge and the last has none, so `sources` is exactly the set of non-destination cities. A target `b` outside it has no outgoing edge and is the destination; every other target is a source and cannot be. Since exactly one city lacks an outgoing edge, the first `b` found is the unique answer.

## Complexity

- **Time:** `O(p)` expected, where `p = paths.length` - two passes with hash-set operations.
- **Space:** `O(p)` for the source set.

## Edge cases

- A single path `[A, Z]`: returns `Z`.
- Paths listed out of order, as in `[[D, B], [B, C]]`: order does not matter.
- A city that is both a source and a target of different edges: it is in `sources`, so it is skipped.
- City names with spaces: treated as plain string keys, no parsing.
- A long line: only the final city is missing from the source set, so the scan finds it wherever it appears in `paths`.
