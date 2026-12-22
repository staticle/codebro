A queen on an `8 x 8` board moves any positive distance along a row, a column, or a diagonal. Given a source and a target square, return the minimum number of moves. A BFS over the 64 squares would work, but the small board hides a closed form: the answer is always 0, 1, or 2. The naive traps are assuming a diagonal move is always available and forgetting that a row move followed by a column move already reaches any square.

## The key observation

From `(sr, sc)`, the queen reaches `(sr, tc)` in one row move, and from there `(tr, tc)` in one column move. Both intermediate and final squares lie on the board because every coordinate is between 1 and 8. Therefore two moves always suffice. One move suffices exactly when the squares share a row, a column, or a diagonal (`|sr - tr| == |sc - tc|`), and zero moves only when they coincide.

## Approach

Check the cases in increasing order. Equal squares return 0. A shared row (`sr == tr`), shared column (`sc == tc`), or shared diagonal (`|sr - tr| == |sc - tc|`) returns 1. Everything else returns 2, justified by the intermediate square `(sr, tc)`.

```text
sr, sc = source
tr, tc = target
if sr == tr and sc == tc: return 0
if sr == tr or sc == tc or |sr - tr| == |sc - tc|: return 1
return 2
```

The lower bounds are immediate: 0 is impossible unless the squares coincide, and 1 is impossible unless they are aligned, because a single queen move stays on one row, column, or diagonal. The upper bound of 2 is constructive: `(sr, tc)` is reachable from the source along row `sr`, and the target is reachable from `(sr, tc)` along column `tc`. Hence the returned value matches the true minimum in all three cases.

## Complexity

- **Time:** `O(1)` - a handful of comparisons.
- **Space:** `O(1)`.

## Edge cases

- Source equals target: 0.
- Same row with different columns: 1.
- Same column: 1.
- Main-diagonal or anti-diagonal alignment: 1.
- No shared row, column, or diagonal: 2.
- The 1-indexing of the board is irrelevant; only equalities and differences are used.
- The two-move construction never leaves the board, since `(sr, tc)` is always a valid square.
