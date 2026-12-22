You may buy once and sell once, later, and want the largest profit; if no profit is possible, return 0. The array is in chronological order and can be empty or as long as `10^5`. The naive trap is the double loop over every buy/sell pair, which is `O(n^2)` (about 10^10 pairs at the limit), and a subtler one is taking the global minimum and global maximum, which is wrong when the maximum occurs before the minimum.

## Approach

One left-to-right pass keeps the cheapest price seen so far. On each day `x`, the best trade that sells today buys at that minimum, so its profit is `x - lo`; update the answer, then lower `lo` if today is cheaper. The reference computes the profit before updating `lo`, so a same-day buy and sell is not considered - it would contribute 0 anyway, and the answer starts at 0.

```text
lo = +infinity
best = 0
for x in prices:
    best = max(best, x - lo)
    lo = min(lo, x)
return best
```

The invariant after processing the first `t` prices is that `lo` is the minimum of those prices and `best` is the maximum profit of any buy/sell pair with both days in the prefix. Initially both hold vacuously. Extending the prefix by `x`: any new best pair either sells on an earlier day (already covered) or sells today, and for a fixed sell day the best buy is the smallest earlier price, which is `lo`; then `lo` is updated to the minimum including `x`. So no pair is missed, and no pair with the sell before the buy is considered, because `lo` only ever holds earlier prices.

## Complexity

- **Time:** `O(n)` - one pass.
- **Space:** `O(1)` - two scalars.

## Edge cases

- Empty array: the loop does not run, return 0.
- Single price: 0.
- Strictly decreasing prices, e.g. `[7, 6, 4, 3, 1]`: 0, no profitable trade.
- Equal prices: 0.
- The maximum before the minimum: correctly 0 for that ordering, which is exactly the trap of max-minus-min.
- Profit on the last day: the update happens on every day, so a sale on the final day is not missed.
