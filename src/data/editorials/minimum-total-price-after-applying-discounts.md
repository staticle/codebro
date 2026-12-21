Assign discounts to items so each discount lands on at most one item and each item receives at most one, minimizing the sum of final prices `p * (100 - d) / 100` (unrounded). With up to `10^5` items and discounts, any subset-based or DP matching is exponential or quadratic - the trap. The other trap is intuition: applying discounts to the cheap items first, which wastes the largest percentages.

## The key observation

Applying discount `d` to price `p` saves exactly `p * d / 100`. For `p1 >= p2` and `d1 >= d2`, pairing large with large saves at least as much as crossing them: `p1 * d1 + p2 * d2 - (p1 * d2 + p2 * d1) = (p1 - p2) * (d1 - d2) >= 0`. And since every discount is at least `1` percent, applying a discount always strictly reduces the total - so use as many as possible, matched in sorted order.

## Approach

- Sort both arrays ascending.
- Walk from the ends of both: pair the largest remaining price with the largest remaining discount, adding `p * (100 - d) / 100` to the answer, until one array runs out.
- Add any leftover prices at full value.

```text
prices.sort()
discounts.sort()
i = len(prices) - 1
j = len(discounts) - 1
ans = 0
while i >= 0 and j >= 0:
    ans += prices[i] * (100 - discounts[j]) / 100
    i -= 1
    j -= 1
while i >= 0:
    ans += prices[i]
    i -= 1
return ans
```

Any optimal assignment can be rewritten as the sorted matching without losing ground: repeatedly, if a discount is applied to a smaller price while a larger price goes un-discounted or takes a smaller discount, swapping to the large-with-large pairing does not increase the sum, by the exchange identity above. Applying fewer discounts is never better because each saves a positive amount. The two-pointer sweep realizes exactly that matching, and unpaired prices contribute their full value, so the result is the minimum.

## Complexity

- **Time:** `O((n + m) log(n + m))` for the sorts; the matching pass is linear.
- **Space:** `O(1)` extra beyond the sorted arrays.

## Edge cases

- Fewer discounts than prices: the largest prices get the discounts; small prices stay full.
- Fewer prices than discounts: the largest discounts go unused only if prices run out first - the largest prices are still paired first.
- A `100` percent discount: the paired item becomes free.
- Prices up to `10^5` and `10^5` items: the sum reaches `10^10`; use a float or 64-bit accumulator.
- Duplicate prices or discounts: ties do not affect the exchange argument.