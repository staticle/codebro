You must replace exactly one element with any integer in `[-10^5, 10^5]`, then take the maximum product of any three elements at distinct indices. With `n` up to `10^5`, trying every replacement and every triple is hopeless - but the replacement value enters the product linearly, which pins it to an endpoint of its allowed range.

## The key observation

Once the two kept elements are fixed, the product is `p * v` where `v` is the replacement and `p` is the pair product. This is linear in `v`, so the best choice is `v = 10^5` when `p > 0` and `v = -10^5` when `p < 0`. So only two boundary replacements ever matter, and only the best pair for each sign counts: the pair with the maximum product (attained at the two smallest or the two largest values) for `v = +10^5`, and the pair with the most negative product (smallest times largest) for `v = -10^5`.

## Approach

1. Sort `nums` numerically.
2. Name the two smallest `a = nums[0]`, `b = nums[1]` and the two largest `c = nums[-2]`, `d = nums[-1]`.
3. With `x = 10^5`, return `max(a * b * x, c * d * x, -a * d * x)`.

```text
sort nums
a, b = nums[0], nums[1]
c, d = nums[n-2], nums[n-1]
x = 100000
return max(a*b*x, c*d*x, -a*d*x)
```

The invariant behind the three candidates: `max(a*b, c*d)` is the largest product of any two elements (a mixed-sign pair's product is dominated by the two-smallest or two-largest pair), and `a*d` is the smallest product of any two elements. The terms `a*b*x` and `c*d*x` are therefore "best pair times `+x`" and `c*d*x` subsumes `a*b*x` when appropriate; the term `-a*d*x` equals `a*d*(-x)`, the "most negative pair times `-x`". Every optimal solution replaces some element with a boundary value and keeps some pair, so one of the two forms above achieves it, and each candidate is realizable because `n >= 3` leaves a slot to replace (for `n == 3` the pair indices and the replaced slot are always distinct positions).

## Complexity

- **Time:** $O(n \log n)$ for the sort; the rest is constant.
- **Space:** $O(1)$ beyond the sorted array.

## Edge cases

- Products reach $10^{15}$, so accumulate in 64-bit integers.
- All zeros or a zero pair: candidates involving 0 collapse to 0; `[0, 10, 0]` correctly yields 0.
- All negative: `a*b*x` pairs the two most negative values for a large positive product.
- Sorting must be numeric - a lexicographic sort of numbers breaks the `a, b, c, d` identities.
- `n == 3`: `c` equals `nums[1]`, and each candidate still corresponds to replacing a distinct third position.