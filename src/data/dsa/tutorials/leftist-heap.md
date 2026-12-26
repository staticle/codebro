# Leftist heap

A **leftist heap** is a mergeable heap: every node stores a *rank* — the length
of its right spine — and the **leftist property** requires `rank(left) ≥
rank(right)`. That single rule keeps the right spine short, so merges walk only
`O(log n)` nodes.

## Controls

- **Values** — `Insert` merges each one in as a singleton heap.

## Operations

- **merge** — recursively merge the two right spines; the larger root wins and
  the loser's tree hangs off the right. If the leftist property breaks, swap
  the children.
- **insert** — a merge with a singleton: `root = merge(root, singleton(v))`.
- **remove** (delete-min) — merge the root's two children, `merge(root.left, root.right)`,
  then fix the leftist property back up the path.
- **clear** — drop the root and every node below it; O(1).

```text
merge(9(4,6), 7(3,8)):
  9 wins the root; 7 slides down the right spine
  rank(7) = 2 > rank(4) = 1 → swap: 9(left 7, right 4)
```

## Complexity

| operation | cost |
| --- | --- |
| merge | O(log n) |
| insert | O(log n) |
| delete-min | O(log n) |
| clear | O(1) |

## Applications

Mergeable priority queues — for example merging schedulers or network flow
algorithms — where several heaps must be combined often.