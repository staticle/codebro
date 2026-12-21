You must fill two disjoint arrays with distinct positive integers: `arr1` gets `uniqueCnt1` numbers not divisible by `divisor1`, `arr2` gets `uniqueCnt2` numbers not divisible by `divisor2`. Return the smallest possible maximum over both arrays. Counts reach `10^9`, so constructing the arrays is out; the answer is monotone in a candidate bound `x`, so binary search on `x` with a counting feasibility test. A greedy assignment is tempting but hard to justify.

## The key observation

In `[1, x]`, the count of numbers not divisible by `d` is `x - x // d`. Let `A` be that count for `divisor1`, `B` for `divisor2`, and `C` for `lcm(divisor1, divisor2)`. Then `x` is achievable iff:

- `A >= uniqueCnt1` (arr1's pool is big enough),
- `B >= uniqueCnt2` (arr2's pool is big enough),
- `C >= uniqueCnt1 + uniqueCnt2` (no chosen number may be divisible by both divisors: a number divisible by both cannot go into either array, so all `u1 + u2` chosen numbers must avoid that; conversely, those three conditions are enough - numbers divisible by `divisor1` only can serve arr2, `divisor2` only can serve arr1, and the rest can serve either).

## Approach

The reference computes `divisor = lcm(divisor1, divisor2)`, defines the predicate above, and binary searches the smallest `x` in `[0, 10^10)` where it turns true via `bisect_left(..., key=f)`.

```text
d = lcm(divisor1, divisor2)

feasible(x):
    a = x - x // divisor1
    b = x - x // divisor2
    c = x - x // d
    return a >= uniqueCnt1 and b >= uniqueCnt2 and c >= uniqueCnt1 + uniqueCnt2

lo = 0, hi = 10^10
while lo < hi:
    mid = (lo + hi) // 2
    if feasible(mid): hi = mid
    else: lo = mid + 1
return lo
```

`feasible` is monotone: every count grows with `x`, so once it holds it holds for all larger bounds, which is exactly what binary search needs. Sufficiency: let `p` count numbers divisible by `divisor1` only, `q` those divisible by `divisor2` only, and `r` the rest (usable by either). Give arr2 its `divisor1`-only numbers first (`min(u2, p)`), then fill the remainder from `r`; arr1 takes from `q` plus what is left of `r`. If `u2 <= p`, arr1 needs `u1 <= q + r = A`; otherwise it needs `u1 + u2 - p <= q + r`, which is `C >= u1 + u2`. Necessity: any valid arrangement with max `x` has `u1` numbers outside `divisor1`'s multiples, `u2` outside `divisor2`'s, and no chosen number divisible by both - giving exactly `A >= u1`, `B >= u2`, `C >= u1 + u2`. So the predicate is exact, and the binary search returns the minimal achievable maximum.

## Complexity

- **Time:** `O(log 10^10)` - about 34 predicate evaluations, each `O(1)` plus an lcm.
- **Space:** `O(1)`.

## Edge cases

- `divisor1 == divisor2`: `d` equals both, the three counts coincide, and the binding condition is `C >= u1 + u2`.
- Coprime divisors: `d` is the product, so `C` is close to `x` and rarely binding.
- Large counts near `10^9`: the answer can approach `2 * 10^9`, so 64-bit arithmetic is required in fixed-width languages; the `10^10` bound is safely above.
- One array's count can be filled from numbers the other array rejects, which is why `A` and `B` alone are not sufficient.
- `x = 0` fails for all positive counts, so the search starts correctly at `lo = 0`.
- Divisors of `2` with a large odd-count requirement push the answer to roughly twice the count.
