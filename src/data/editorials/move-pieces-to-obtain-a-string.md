You are given two strings `start` and `target` of equal length built from `'L'`, `'R'` and `'_'`. An `'L'` piece can step one position left into a blank, an `'R'` piece can step one position right into a blank, and blanks are just empty space. Return whether `start` can be turned into `target`. With `n` up to `10^5` the naive trap is searching reachable strings - a BFS over move sequences explodes - but pieces never change identity, so only their order and the direction each one must travel matter.

## The key observation

Pieces can never jump over each other: a move shifts a piece into an adjacent blank, so the relative order of all pieces is invariant and blanks simply move between them. Reading both strings left to right and ignoring blanks must therefore give the same sequence of pieces.

Each matched piece also only moves one way. If the `t`-th piece is an `'L'` at index `i` in `start` and `j` in `target`, it can only move left, so `i >= j` is required. For `'R'` the requirement is `i <= j`.

## Approach

- Collect `(piece, index)` pairs for every non-blank character of both strings.
- Reject immediately if the lists differ in length - a piece would have to appear or vanish.
- Walk the lists together: characters must match, `'L'` must satisfy `i >= j`, `'R'` must satisfy `i <= j`.
- Return `true` if every pair passes.

```text
a = [(c, i) for i, c in start if c != '_']
b = [(d, j) for j, d in target if d != '_']
if len(a) != len(b): return false
for t = 0 to len(a) - 1:
    (c, i) = a[t]
    (d, j) = b[t]
    if c != d: return false
    if c == 'L' and i < j: return false
    if c == 'R' and i > j: return false
return true
```

Necessity follows from the invariants above. Sufficiency: move the `'R'` pieces from rightmost to leftmost, then the `'L'` pieces from leftmost to rightmost. When an `'R'` moves, every `'R'` to its right is already placed at a further-right target, and every `'L'` to its right still sits at or beyond its own target, which is further right still - so the corridor up to the `'R'`'s target is blank. The `'L'` phase is symmetric. Every step is a legal move, so the target is reached.

## Complexity

- **Time:** `O(n)` - one pass to extract pieces, one pass to compare.
- **Space:** `O(n)` for the piece lists; two pointers over the strings would give `O(1)`.

## Edge cases

- Different piece counts, e.g. `start = "_"`, `target = "L"`: `false`.
- Same count but different piece order, e.g. `start = "R_L_"`, `target = "__LR"`: `false`.
- `start = "_R"`, `target = "R_"`: the `'R'` would have to move left, `false`.
- `start = "L_"`, `target = "_L"`: the `'L'` would have to move right, `false`.
- Identical strings, or strings made only of blanks: `true`.
