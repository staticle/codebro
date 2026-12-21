Count non-empty submatrices of an `m x n` matrix whose sum equals `target`. The values are negative as well as positive, and `target` can be negative, which rules out sliding windows: with negative entries a window's sum is not monotone in its endpoints. The naive enumeration of all rectangles is `O(m^2 * n^2)` pairs of row and column spans, and while `100 x 100` is not enormous, the intended solution is a dimension down.

## Approach

Compress one dimension to a 1-D problem:

1. Fix the top row `i`.
2. Keep a column accumulator `col` of length `n`, initially zero.
3. Extend the bottom row `j` from `i` to `m - 1`, adding `matrix[j][k]` to `col[k]`. Now `col[k]` is the sum of column `k` between rows `i` and `j`.
4. Any submatrix whose rows span exactly `[i, j]` corresponds to a contiguous subarray of `col`, and its sum is that subarray's sum. Count subarrays summing to `target` with prefix sums and a hash map: `d[0] = 1`, then for each value `x` do `s += x`, `cnt += d[s - target]`, `d[s] += 1`.
5. Add `cnt` to the answer.

```text
count_subarrays(nums, target):
    d = {0: 1}
    s = 0
    cnt = 0
    for x in nums:
        s += x
        cnt += d.get(s - target, 0)
        d[s] = d.get(s, 0) + 1
    return cnt

ans = 0
for i in 0 .. m - 1:
    col = [0] * n
    for j in i .. m - 1:
        for k in 0 .. n - 1:
            col[k] += matrix[j][k]
        ans += count_subarrays(col, target)
return ans
```

Every submatrix has exactly one row span `[i, j]` and one column interval, so it is counted at exactly one iteration of the outer loops. For a fixed span, the submatrix sum equals the sum of `col` over the column interval, and the prefix-sum pass counts exactly the intervals whose sum is `target`: a prefix sum `s` ends an interval with sum `target` for each earlier prefix equal to `s - target`, and `d` holds how many earlier prefixes had that value. Negative entries are handled naturally because the map keeps all prefix sums, not just an ordered window.

## Complexity

- **Time:** `O(m^2 * n)` - `O(m^2)` row spans, each doing `O(n)` accumulation and `O(n)` counting. With `m, n <= 100` this is about $10^6$ steps.
- **Space:** `O(n)` for `col` and the prefix-sum map (at most `n + 1` distinct keys per pass).

## Edge cases

- A single cell equal to `target`: counted once.
- `target = 0` on a zero matrix: every submatrix counts.
- Negative values: still correct, since counting is by exact prefix sums.
- No submatrix matches: returns `0`.
- `target` outside the possible sum range: returns `0`.
