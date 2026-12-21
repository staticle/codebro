Count ordered pairs `(r_i, c_j)` such that row `i` equals column `j` as arrays - same values in the same order. The grid is square with `n ≤ 200`, so there are `n^2 = 4 * 10^4` pairs and each comparison costs up to `n` steps. Two traps: sorting a row or column before comparing is wrong, because order matters (`[1, 2]` is not `[2, 1]`); and materializing a column into a fresh array (or a string key) for every pair allocates `O(n)` memory `n^2` times. At this size the direct element-wise comparison with early exit is both the simplest and the fastest constant-factor choice - the reference solution is exactly that triple loop.

## Approach

- Set `ans = 0`.
- For every row index `i` and column index `j`:
  - assume they match (`ok = true`);
  - for every `k` in `0..n-1`, compare `grid[i][k]` with `grid[k][j]`; on the first mismatch clear `ok` and break;
  - if `ok` is still true, increment `ans`.
- Return `ans`.

```text
ans = 0
for i in 0..n-1:
    for j in 0..n-1:
        ok = true
        for k in 0..n-1:
            if grid[i][k] != grid[k][j]:
                ok = false
                break
        if ok:
            ans += 1
return ans
```

The inner loop is a complete check: row `i` equals column `j` iff every position agrees, `grid[i][k] == grid[k][j]`. The early break only skips pairs already known unequal, so it never changes the count. Because `i` and `j` range independently over all indices, every ordered pair is examined exactly once, and duplicates are counted with multiplicity - if two rows equal the same column, both pairs count.

## Complexity

- **Time:** `O(n^3)` worst case (all rows and columns identical, no early exit), which is `8 * 10^6` comparisons at `n = 200`.
- **Space:** `O(1)` beyond the input.

A hash-map solution could count row and column multiplicities in `O(n^2)` expected time, but at this constraint the cubic loop needs no allocation and no hashing of arrays.

## Edge cases

- `n = 1`: the single row equals the single column, answer `1`.
- Equal as multisets but not in order: correctly rejected.
- Repeated rows or columns: each matching pair counted separately (second example: rows 2 and 3 both match column 2, giving two pairs).
- A mismatch at `k = 0`: the remaining positions are skipped.
