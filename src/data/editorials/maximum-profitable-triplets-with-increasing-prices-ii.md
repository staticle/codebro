Given arrays `prices` and `profits` of length `n`, pick three indices `i < j < k` with `prices[i] < prices[j] < prices[k]` and maximize `profits[i] + profits[j] + profits[k]`, or return `-1`. With $n$ up to 50000, enumerating pairs or triplets is too slow; the small value range of prices (at most 5000) is the hint.

The naive trap is to fix `i` and `j` and scan for `k`, which stays quadratic. Instead, fix the middle index.

## The key observation

For a fixed middle index `j`, the best triplet through it is the best profit of any `i < j` with `prices[i] < prices[j]`, plus `profits[j]`, plus the best profit of any `k > j` with `prices[k] > prices[j]`. The three parts are independent once `j` is fixed. Each part is a prefix maximum over a price range, which a max-Fenwick tree indexed by price answers in $O(\log m)$.

## Approach

Sweep left to right with a Fenwick tree storing, at price `p`, the maximum profit seen so far among items with that price. A prefix query up to `prices[i] - 1` gives `left[i]`, the best earlier item with a strictly smaller price; then insert `profits[i]` at `prices[i]`.

For `right[i]`, sweep right to left with a second tree indexed by the reversed price `m + 1 - prices[i]`, where `m = max(prices)`. A strictly greater price becomes a strictly smaller reversed rank, so again a prefix query up to `r - 1` gives the best later item with a larger price.

Finally, scan for the best `left[i] + profits[i] + right[i]` among indices where both sides exist. Profits are positive, so the sentinel 0 safely means "no item".

```text
maxProfit(prices, profits):
    n = length(prices), m = max(prices)
    left = [0] * n, right = [0] * n
    tree = maxFenwick(m + 1)
    for i in 0..n-1:
        left[i] = tree.query(prices[i] - 1)
        tree.update(prices[i], profits[i])
    tree = maxFenwick(m + 1)
    for i in n-1..0:
        r = m + 1 - prices[i]
        right[i] = tree.query(r - 1)
        tree.update(r, profits[i])
    ans = -1
    for i in 0..n-1:
        if left[i] > 0 and right[i] > 0:
            ans = max(ans, left[i] + profits[i] + right[i])
    return ans
```

The invariant is that after processing index `i`, the first tree's prefix up to any price `p` equals the maximum profit among processed indices with price at most `p`. The left sweep therefore computes exactly the best `i < j` with a smaller price, and the mirrored right sweep the best `k > j` with a larger price. Combining them over `j` covers every valid triplet, and the maximum over `j` is the answer. The strict inequality is why the query uses `p - 1` rather than `p`.

## Complexity

- **Time:** $O(n \log m)$ for the two sweeps, where $m \le 5000$.
- **Space:** $O(n + m)$ for the two arrays and the trees.

## Edge cases

- No valid triplet (`n = 3` with non-increasing prices): the answer stays `-1`.
- Strictly decreasing prices: every `right` is 0, so `-1`.
- Equal prices: excluded by the strict inequality, handled by querying `p - 1`.
- All prices equal: no triplet.
- `n = 3`: only index 1 can be the middle.
- Profits are at least 1, so 0 unambiguously means "missing".
