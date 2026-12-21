Count the 3-colorings of an `m x n` grid with no two edge-adjacent cells equal, modulo 10^9+7. `m <= 5` but `n` can be 1000, so brute force over 3^(m n) colorings is astronomically infeasible; the constraint that makes the problem tractable is the tiny number of rows.

## The key observation

Adjacency constraints are local: a cell only cares about its vertical neighbor (same column) and horizontal neighbor (same row, adjacent column). So a column is fully described by its own coloring, and a coloring of the whole grid is a sequence of columns where each consecutive pair is compatible. With `m <= 5` there are only `3^m <= 243` possible columns, and at most `3 * 2^(m-1) = 48` of them are internally valid - small enough to run a DP over columns.

## Approach

- Encode a column as a base-3 integer of `m` digits, one digit (row color) per cell.
- A column is valid if no two vertically adjacent digits are equal.
- Two valid columns `x`, `y` are compatible if their digits differ in every row.
- Precompute `compat[x]` = all `y` compatible with `x`.
- `f[x]` = number of colorings of the columns so far ending with column `x`; start at 1 for each valid `x`.
- For each of the remaining `n-1` columns compute `g[x] = sum(f[y] for y in compat[x]) mod 1e9+7`, then `f = g`.
- Answer: `sum(f) mod 1e9+7`.

```text
valid = { x in [0, 3^m) : adjacent base-3 digits of x differ }
compat[x] = { y in valid : every digit of y differs from x }
f[x] = 1 for x in valid
repeat n - 1 times:
    g[x] = 0 for all x
    for x in valid:
        for y in compat[x]:
            g[x] = (g[x] + f[y]) mod (10^9 + 7)
    f = g
return sum(f) mod (10^9 + 7)
```

Invariant: after processing `k` columns, `f[x]` equals the number of legal colorings of the first `k` columns whose last column is exactly `x`. Base: one column, `f[x] = 1` for each valid `x` and 0 otherwise. Step: a legal coloring ending in `x` over `k+1` columns is a legal coloring ending in some `y` over `k` columns extended by `x`, and the extension is legal iff `y` is compatible with `x` - so the sum counts each exactly once. Both constraint types are enforced: vertical inside `valid`, horizontal inside `compat`. The final sum over last columns covers every legal coloring exactly once.

## Complexity

- **Time:** `O(n * V^2)` with `V <= 48` valid columns - about 2.3 * 10^6 additions worst case, plus `O(3^(2m))` to build compatibility.
- **Space:** `O(3^m)` for the DP arrays and compatibility lists.

## Edge cases

- `n = 1`: the answer is the number of valid columns, `3 * 2^(m-1)` (`3` when `m = 1`).
- `m = 1`: every column is valid and adjacent columns just need different colors, so the answer is `3 * 2^(n-1)` (`6` for `n = 2`).
- `m = 5`: `3^5 = 243` encodings, 48 valid.
- The modulo must be applied on every addition, since the counts grow exponentially.
- The digit order of the encoding must be identical in the vertical and horizontal checks (row `r` is digit `r` of the base-3 expansion).
