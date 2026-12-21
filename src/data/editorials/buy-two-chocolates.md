Given chocolate prices and a budget, buy exactly two distinct chocolates with the smallest possible total; if that total exceeds the budget, return the original `money`, otherwise return the leftover. The array is tiny (`n <= 50`), so even checking all pairs is fine, but the minimizing pair has a clean characterization: the two smallest prices. The naive traps are picking the same chocolate twice, returning a negative leftover, and returning `money - cost` without the affordability check.

## Approach

Sort the prices and take the two smallest. Their sum is the minimum over all pairs, so compare it with `money`: if it exceeds the budget no pair is affordable (every other pair costs at least as much) and the answer is `money`; otherwise the leftover is `money - cost`, which is non-negative and as large as possible because `cost` is as small as possible.

```text
sort(prices)
cost = prices[0] + prices[1]
if cost > money: return money
return money - cost
```

Exchange argument: after sorting, `p[0] <= p[1] <= ...`, and any pair of distinct indices `i < j` has `p[i] >= p[0]` and `p[j] >= p[1]` (since `j >= 1`), so its sum is at least `p[0] + p[1]`. The first two sorted prices therefore minimize the sum. If that minimum exceeds `money`, every pair does, so no valid purchase exists and the specified fallback is `money`. Otherwise the purchase is valid and its leftover is maximal, since no pair is cheaper.

## Complexity

- **Time:** $O(n \log n)$ for the sort; an $O(n)$ single pass tracking the two minima is an easy alternative.
- **Space:** $O(1)$ extra beyond the array (the reference sorts `prices` in place).

## Edge cases

- Exactly two chocolates: only one pair exists - buy it or return `money`.
- Equal prices: any two cheapest are equivalent.
- `cost == money`: leftover 0, which is allowed (non-negative).
- Cannot afford any pair: return `money` unchanged, not 0 or -1.
- Duplicate prices: two different indices are still required; positions 0 and 1 after sorting are distinct.
- Budget larger than everything: leftover is `money` minus the two smallest prices.
