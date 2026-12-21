Pick one cell per row of an `m x n` matrix, maximizing the sum of the picked values minus `|c1 - c2|` for each pair of consecutive rows. `m * n` is at most 10^5 but either side can be large, so the obvious DP `f[r][c] = points[r][c] + max_k (f[r-1][k] - |c - k|)` is `O(m n^2)` - the trap, since with `n` around 5 * 10^4 and `m = 2` that is billions of transitions.

## The key observation

Split the absolute value by which side `k` is on. For `k <= c` the transition is `f[k] - (c - k) = (f[k] + k) - c`, and the best such `k` is a prefix maximum of `f[k] + k`. For `k >= c` it is `f[k] - (k - c) = (f[k] - k) + c`, a suffix maximum of `f[k] - k`. So each row needs only two linear sweeps instead of a quadratic scan per cell.

## Approach

- `f = points[0]`: the best score ending in each column after the first row.
- For each following row `p`, sweep left to right keeping `lmx = max(f[j] + j)`; set `g[j] = p[j] + lmx - j`.
- Sweep right to left keeping `rmx = max(f[j] - j)`; set `g[j] = max(g[j], p[j] + rmx + j)`.
- Both sweeps must read the old `f`, never the partially built `g` - that is why `g` is a separate array.
- Set `f = g` and return `max(f)` after the last row.

```text
f = points[0]
for each row p after the first:
    g = [0] * n
    lmx = -inf
    for j = 0 .. n-1:
        lmx = max(lmx, f[j] + j)
        g[j] = p[j] + lmx - j
    rmx = -inf
    for j = n-1 .. 0:
        rmx = max(rmx, f[j] - j)
        g[j] = max(g[j], p[j] + rmx + j)
    f = g
return max(f)
```

Invariant: `f[j]` is the maximum score for the rows processed so far, ending at column `j`. For the next row, `g[j] = p[j] + max_k (f[k] - |j - k|)`. When `k <= j`, the term equals `(f[k] + k) - j`, and `lmx` at position `j` is exactly `max_{k<=j}(f[k] + k)`, so the left sweep covers all those `k`. When `k >= j`, the term equals `(f[k] - k) + j`, covered by the suffix maximum. Every `k` falls into at least one case (`k = j` into both), so the maximum over `k` is exact. Induction over rows then makes the answer the maximum over ending columns of the last row.

## Complexity

- **Time:** `O(m n)` - two sweeps per row.
- **Space:** `O(n)` - two rolling arrays.

## Edge cases

- A single row: return `max(points[0])`.
- A single column: the penalty is always 0, the answer is the sum of the column.
- Large values: the answer can reach about 10^10, so Java and C++ need `long` (JavaScript numbers stay exact far below 2^53).
- All zeros: answer 0.
- `n = 1`: the two sweeps coincide, which is harmless.
- Points can be 0, so the sentinel must be a true `-inf`, not 0.
