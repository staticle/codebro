Choose a non-empty subset of rows of a binary matrix such that, for every column, the number of `1`s among the chosen rows is at most `floor(k / 2)`, where `k` is the subset size; return the row indices sorted ascending, or `[]` if no such subset exists. With `m` up to `10^4`, enumerating subsets is hopeless - but `n <= 5`, which is the constraint that matters: a row is just a 5-bit mask, so there are at most 32 distinct rows, and the structure collapses.

## The key observation

Encode each row as a bitmask. A single row is good iff every column sum is `0`, i.e. the mask is `0`. Two rows are good iff no column has two `1`s, i.e. their masks are disjoint.

Any good subset can be replaced by one of size at most two: if a good subset has `k >= 3` rows and contains no zero row and no disjoint pair, then every chosen row intersects all `k - 1` others. Column `c` holds `x_c <= floor(k/2)` ones, so a row with `t` ones can meet at most `t * (k/2 - 1)` others, forcing `t >= (k-1)/(k/2-1) > 2`, hence `t >= 3` for every chosen row. That gives at least `3k` total ones, while the column bound gives at most `n * k / 2 <= 5k/2` - a contradiction.

## Approach

- Build the mask of each row, `mask |= grid[i][j] << j`.
- If a mask is `0`, return `[i]` immediately.
- Otherwise store `mask -> i` in a map (one representative per mask is enough; the reference keeps the last index seen).
- Check every ordered pair of stored masks: if `a & b == 0`, return the two indices sorted ascending.
- If no pair works, return `[]`.

```text
g = empty map
for i, row in grid:
    mask = 0
    for j, bit in row:
        mask |= bit << j
    if mask == 0: return [i]
    g[mask] = i
for (a, i) in g:
    for (b, j) in g:
        if (a & b) == 0:
            return sorted([i, j])
return []
```

Invariant: `g` holds one index per distinct non-zero row mask. The two lemmas above say a good subset exists iff a zero row exists or two masks are disjoint, so returning on the first such find is optimal and the final `[]` is correct: no zero row and no disjoint pair means no good subset of any size.

## Complexity

- **Time:** `O(m * n + 4^n)` - building the masks, then at most `32 * 32` pairs; with `n <= 5` that is effectively `O(m)`.
- **Space:** `O(2^n)` for the map, at most 32 entries.

## Edge cases

- A zero row: returned alone with index `i`.
- Multiple zero rows: the first one is returned.
- A disjoint pair with indices out of order: the result is sorted.
- Duplicate masks: deduplicated; two equal non-zero masks can never be disjoint.
- No good subset (`[[1, 1, 1], [1, 1, 1]]`): returns `[]`.
- `1 x 1` grid: `[[0]]` returns `[0]`, `[[1]]` returns `[]`.
- `n = 1`: a good subset needs a row with a `0`, i.e. mask `0`.
