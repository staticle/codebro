You must pick exactly one value from each row of an `m x n` matrix and minimize `|sum - target|`. Values are positive, `m, n <= 70`, each value at most 70, and `target <= 800`, so the largest possible sum is `70 * 70 = 4900`.

The naive traps: choosing greedily the value closest to the remaining target in each row (a locally good pick can force a bad one later), or enumerating all `n^m` combinations, which is astronomical even for `70 x 70`.

## Approach

Track the set of sums reachable after each row as a boolean array `f`, where `f[j]` means "some choice, one per processed row, sums to `j`". Start with `f = [true]` (sum 0). For a row whose maximum value is `mx`, allocate `g` of length `len(f) + mx` and, for every `x` in the row, mark `g[j]` for each reachable `j`: `g[j] |= f[j - x]` for `j` in `x .. len(f) + x - 1`. After the last row, scan all reachable `j` and take the minimum of `|j - target|`.

The array grows by the row maximum each time, so its length is `1 + sum of row maxima`, bounded by `1 + 70 * 70 = 4901` - small enough for the nested loops.

```text
f = [true]
for row in mat:
    mx = max(row)
    g = [false] * (len(f) + mx)
    for x in row:
        for j in x .. len(f) + x - 1:
            g[j] = g[j] or f[j - x]
    f = g
ans = infinity
for j in 0 .. len(f) - 1:
    if f[j]:
        ans = min(ans, |j - target|)
return ans
```

Invariant: after processing the first `r` rows, `f[j]` is true exactly when there is a choice of one element from each of those rows summing to `j`. The base case is the empty choice (sum 0). The transition is sound - every marked sum comes from a reachable prefix plus one value of the next row - and complete, since every choice ends with some `x` added to a reachable prefix. The final scan therefore minimizes over exactly all achievable sums, so the returned value is the true optimum.

## Complexity

- **Time:** `O(m * n * S)` with `S` the largest DP length - at most `O(70 * 70 * 4901)`.
- **Space:** `O(S)` - two boolean arrays.

## Edge cases

- One row: the answer is the distance from `target` to the closest element.
- `target` below every achievable sum: the smallest sum wins.
- `target` above every achievable sum: the largest sum wins.
- Duplicate values in a row: harmless, the OR marks the same sums.
- Exact hit: returns 0.
