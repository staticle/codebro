For each query `[k, m]` Bob selects exactly `m` chocolates. A chocolate of price `p` costs Bob `min(p, k)` and Alice `max(0, p - k)`, so it contributes `p` when `p <= k` and `2k - p` when `p > k` to Bob's relative loss `b - a`. With `n` and the query count up to $10^5$, scanning all chocolates per query is $10^{10}$ work. The naive trap is assuming Bob should always take the `m` cheapest; the second term decreases with price, so expensive chocolates can be the better pick.

## The key observation

The contribution of price `p` is `c(p) = min(p, 2k - p)`: it rises with `p` up to `k` and falls afterwards. Hence if a selected price is smaller than an unselected one on the same side of `k`, swapping lowers the cost, so the selection is the `l` cheapest plus the `m - l` most expensive for some `l`.

## Approach

1. Sort `prices` and build prefix sums `s`.
2. For a query, binary search `l` in `[0, min(m, count of prices <= k)]`.
3. For a candidate `l`, `r = m - l` items come from the right; compare the next left candidate `prices[l]` with the smallest right item's contribution `2k - prices[n - r]`.
4. If `prices[l] < 2k - prices[n - r]`, one more left item improves the loss, so move `l` up; otherwise move down.
5. The loss is `s[l] + 2k*r - (s[n] - s[n - r])` - Bob pays `k` for each right item, Alice pays the rest.

```text
sort(prices)
s = prefix_sums(prices)
for (k, m) in queries:
    lo = 0
    hi = min(m, upper_bound(prices, k))
    while lo < hi:
        mid = (lo + hi) // 2
        r = m - mid
        if prices[mid] < 2*k - prices[n - r]: lo = mid + 1
        else: hi = mid
    l = lo; r = m - l
    ans.append(s[l] + 2*k*r - (s[n] - s[n - r]))
```

For a fixed `l` the total loss is `L(l) = s[l] + 2k(m - l) - (s[n] - s[n - (m - l)])`. Moving from `l` to `l+1` swaps in `prices[l]` and drops `prices[n - r]`, changing the loss by `prices[l] - (2k - prices[n - r])`. Both terms grow with `l`, so this difference is non-decreasing: `L` is discrete convex and the first `l` where the difference is non-negative is its minimum. The predicate `prices[mid] < 2k - prices[n - r]` is exactly "the next swap improves" and is monotone, so the binary search finds that optimum. The formula then sums Bob's payments (`s[l]` plus `k` per right item) and subtracts Alice's (the suffix sum minus `k` per right item). Capping `l` at the count of prices `<= k` is safe: an item above `k` costs `2k - p < k` and is better taken from the right end.

## Complexity

- **Time:** `O(n log n + q log n)` - one sort and one binary search per query.
- **Space:** `O(n)` for the sorted array and prefix sums.

## Edge cases

- `m = n`: every chocolate must be taken; the formula still holds with `l + r = n`.
- `k` at least as large as every price: all contributions are `p`, so the answer is the sum of the `m` cheapest.
- `k` smaller than every price: `l = 0`, all items come from the right, and the loss can be very negative.
- `price == k`: contribution `k`; `bisect_right` includes it in the left side.
- The answer can exceed 32 bits, so Java returns `long[]`.
