# Skip list

A **skip list** is a sorted sequence of keys stacked in linked lists: the
bottom list holds every key, and each higher list holds a random sample of the
keys below. Search hops right along the top levels and drops down when the next
key overshoots, skipping long stretches in O(log n) expected steps — with none
of a balanced tree's rotations.

## Controls

- **Values** — the keys. `Insert` reads them all in order; `Search` and `Remove`
  read the first one.
- **Coin flips** — a bit string that drives the height coin, e.g. `110100`.
  Each inserted key consumes bits left to right: a `1` promotes it one level, a
  `0` stops. So `110100` gives the first key 3 levels, the second 1, the third
  1, and so on. Leave it blank for the deterministic fallback coin.

## Operations

- **insert** — flip a coin per level (each extra level has probability ½) to
  give the node a random height, then splice it into every list it belongs to.
- **search** — start at the head on the top level; hop right while the next
  key is smaller than the target, then drop one level. Repeat until the bottom
  level finds (or rules out) the key.
- **remove** — walk down like a search to find the target on the bottom level,
  then unlink it at every level where it appears: the deleted node has the same
  height on each list, so each list it belongs to needs one splice.

```text
L2   H → 5 ────────→ 25
L1   H → 5 ────────→ 25 ────────→ 45
L0   H → 5 → 15 → 25 → 35 → 45

search 35: L2 5→25 (next null, drop) · L1 25→45 (45 > 35, drop) · L0 → 35 ✓

remove 25: one splice per list it sits on — L2, L1 and L0 each lose a node.
```

## Complexity

| operation | cost |
| --- | --- |
| insert | O(log n) average |
| search | O(log n) average |
| delete | O(log n) average |

## Applications

Ordered maps and sets in concurrent systems (locks are per-list, so readers
rarely contend) and as the index in Redis's sorted sets (via ziplist/skiplist
hybrids) and LevelDB memtables.