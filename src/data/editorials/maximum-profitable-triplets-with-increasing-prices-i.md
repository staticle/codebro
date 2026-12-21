Pick `i < j < k` with strictly increasing prices and maximize the sum of profits. With `n <= 2000`, the naive triple loop is `O(n^3)` - around 8 * 10^9 operations - and is the trap; the intended solution is `O(n^2)`. Note that the indices must be increasing, which rules out sorting by price, and the price inequalities are strict.

## The key observation

Fix the middle index `j`. The constraints split cleanly: `i < j < k`, `prices[i] < prices[j]`, `prices[j] < prices[k]`, and the profit is additive. So for each `j` the best triplet with that middle is `best_left(j) + profits[j] + best_right(j)`, where `best_left` is the maximum profit among `i < j` with smaller price and `best_right` the maximum profit among `k > j` with larger price. Both can be found by linear scans, giving `O(n)` per `j`.

## Approach

- `ans = -1`.
- For each `j`:
  - `left = right = 0`;
  - scan `i < j`: if `prices[i] < prices[j]`, `left = max(left, profits[i])`;
  - scan `k > j`: if `prices[j] < prices[k]`, `right = max(right, profits[k])`;
  - if both are positive, `ans = max(ans, left + profits[j] + right)`.
- Return `ans`.

```text
ans = -1
for j, x in enumerate(profits):
    left = right = 0
    for i in 0 .. j-1:
        if prices[i] < prices[j]:
            left = max(left, profits[i])
    for k in j+1 .. n-1:
        if prices[j] < prices[k]:
            right = max(right, profits[k])
    if left > 0 and right > 0:
        ans = max(ans, left + x + right)
return ans
```

For a fixed `j`, `left` is the maximum profit among all valid left partners (and 0 if there is none), and `right` likewise. Any triplet with middle `j` has profit at most `left + profits[j] + right`, and combining the indices achieving `left` and `right` with `j` respects all three ordering and price constraints, so the bound is attained. Taking the maximum over all `j` covers every triplet exactly by its middle index. The sentinel `0` is safe because profits are positive, so `left > 0` means a partner exists; if no `j` has both sides, `ans` stays `-1`.

## Complexity

- **Time:** `O(n^2)` - for each `j`, two scans of at most `n`.
- **Space:** `O(1)` beyond the input.

## Edge cases

- `n = 3`: a single candidate triplet.
- Strictly decreasing prices: no valid triple, returns `-1`.
- Equal prices: rejected by the strict inequalities (`<`), e.g. `[2, 2, 3]` has no valid `i, j` pair.
- Strictly increasing prices: every index triple works, so all combinations are considered.
- All profits positive: the `0` sentinel can never be confused with a real profit.
- Any valid triplet is found, since every `j` is examined as the middle.
