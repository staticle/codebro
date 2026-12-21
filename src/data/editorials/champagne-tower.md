A pyramid of glasses: row `i` has `i + 1` glasses, each holding one cup. Pour `poured` cups into the top glass; once a glass is full, the excess splits evenly between the two glasses below it (bottom-row excess spills on the floor). Return how full glass `query_glass` of row `query_row` ends up, clamped to `[0, 1]`.

`poured` can be $10^9$, so simulating cup by cup is hopeless, and plain recursion overflows exponentially because the same glass is reached through many paths. What matters is that the process is linear and local: each glass's content depends only on the two glasses above it.

## The key observation

Store `f[i][j]`, the total champagne that reaches glass `(i, j)` before clamping. If it exceeds one cup, exactly one stays and `(f[i][j] - 1) / 2` flows to each child. If it does not exceed one, nothing flows down. Processing rows top to bottom means row `i` is final before row `i+1` is touched, since every contribution to row `i+1` comes from row `i`.

Only rows up to `query_row` matter: anything below the queried row cannot flow back up.

## Approach

1. Allocate a `101 x 101` grid of zeros - `query_row < 100`, so row `query_row + 1` is the last row ever written.
2. Set `f[0][0] = poured`.
3. For each row `i` from 0 to `query_row`, and each glass `j` in `0..i`: if `f[i][j] > 1`, compute `half = (f[i][j] - 1) / 2`, set `f[i][j] = 1`, and add `half` to `f[i+1][j]` and `f[i+1][j+1]`.
4. Return `f[query_row][query_glass]`.

The clamping is essential: a glass can never hold more than one cup, and the excess must be propagated exactly once. Since row `i` is fully processed before `i+1`, a child's value is complete when its turn comes and it is never revisited after overflowing.

```text
f = 101 x 101 zeros
f[0][0] = poured

for i in 0..query_row:
    for j in 0..i:
        if f[i][j] > 1:
            half = (f[i][j] - 1) / 2
            f[i][j] = 1
            f[i+1][j] += half
            f[i+1][j+1] += half

return f[query_row][query_glass]
```

By induction on rows: before row `i` is processed, `f[i][j]` equals the sum of all overflow routed into it from row `i-1`, capped at 1 after processing. Each parent's overflow is split exactly as the pouring rule dictates, and no parent is skipped because every glass in rows above has already been finalized. The value at the queried glass is therefore its true final content, already capped at one cup. Fractional amounts are exact in binary floating point because they are sums of halves.

## Complexity

- **Time:** $O(query\_row^2)$ - the triangular number of glasses above the queried row, at most about $10^4$ operations.
- **Space:** $O(query\_row^2)$ - the grid, fixed at $101 \times 101$.

## Edge cases

- `poured = 0`: every glass stays 0.
- `query_row = 0`: the top glass holds `min(poured, 1)`.
- `poured = 1`: only the top glass is full; everything below is 0.
- Huge `poured`: the grid is still only 100 rows deep, and the excess simply spills at the bottom.
- The queried glass receives flow from only two parents: both are accumulated before it is processed.
- Half-cup splits: `.5`, `.25` and similar values are represented exactly.
