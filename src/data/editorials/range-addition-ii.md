An `m x n` zero matrix receives operations `[a, b]`, each incrementing every cell in the top-left `a x b` rectangle. Return how many cells hold the maximum value afterward. The naive trap is simulating the matrix: with `m, n` up to `4 * 10^4` that is 1.6 billion cells, before even applying up to `10^4` operations.

## The key observation

Every operation only increments a rectangular prefix anchored at `(0, 0)`. A cell `(x, y)` is touched by operation `[a, b]` exactly when `x < a` and `y < b`. So its final value is the number of operations with `a > x` and `b > y`, which is non-increasing as `x` or `y` grows. The maximum therefore sits in the intersection of all operated rectangles, `0 <= x < min(a_i)` and `0 <= y < min(b_i)`. Every cell in that intersection received all operations; every cell outside it misses at least one operation and is strictly smaller. The count of maximum cells is thus `min(a_i) * min(b_i)`, seeded with `m` and `n` so that no operations means the whole matrix.

## Approach

- Start with `A = m` and `B = n`.
- For each operation `[a, b]`, set `A = min(A, a)` and `B = min(B, b)`.
- Return `A * B`.

```text
A = m
B = n
for [a, b] in ops:
    A = min(A, a)
    B = min(B, b)
return A * B
```

The running pair `(A, B)` is exactly the tightest prefix rectangle after the operations seen so far: by induction it equals `(min over processed a_i, min over processed b_i)`, because each operation can only shrink it. Cells inside it were inside every operation rectangle and so carry the maximum value `len(ops)`; cells outside fail at least one operation's bounds and carry less. With no operations, `(A, B) = (m, n)` and all `m * n` zero cells tie for the maximum.

## Complexity

- **Time:** `O(k)` for `k` operations - one constant-time update each.
- **Space:** `O(1)` extra.

## Edge cases

- No operations: returns `m * n`, since the whole matrix is zero and every cell is maximal.
- One operation covering the whole matrix: returns `m * n`.
- Operations that are all at least `[m, n]`: the minimum never shrinks, returns `m * n`.
- Repeated identical operations do not change the minimum.
- An operation smaller in only one dimension shrinks just one factor, e.g. `[1, n]` leaves a single row of maxima.
