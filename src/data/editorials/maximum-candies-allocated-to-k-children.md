Split piles (never merge) and give each of `k` children the same number `c` of candies, all from one pile. Maximize `c`. The naive approach tries every `c` from `max(candies)` down and checks feasibility; with pile sizes up to `10^7` that is far too slow. The key is monotonicity: a pile of size `x` can serve `floor(x / c)` children with `c` candies each, and that count only grows as `c` shrinks. Feasibility is therefore a prefix of the candidates, which is exactly what binary search needs.

## Approach

Binary search the answer over `[0, max(candies)]`. A candidate `c > 0` is feasible when `sum(x // c for x in candies) >= k`: each pile contributes as many full portions as it can, and portions never mix piles. Use the upper middle `(l + r + 1) // 2`: if `mid` is feasible, move `l = mid` (keeping it), otherwise `r = mid - 1`. The upper middle is what guarantees progress when `l` and `r` differ by one.

```text
l = 0
r = max(candies)
while l < r:
    mid = (l + r + 1) // 2
    if sum(x // mid for x in candies) >= k:
        l = mid
    else:
        r = mid - 1
return l
```

The invariant is that the answer lies in `[l, r]`, with `l = 0` standing for "no positive candidate is known feasible". Feasibility is monotone decreasing in `c`: for `c' < c`, `x // c' >= x // c` for every pile, so every feasible candidate implies all smaller ones are feasible too. The feasible set is thus `[0, best]`, and the standard upper-middle search converges to its right end. Note `mid >= 1` throughout the loop - `r >= 1` because `candies[i] >= 1`, and the upper middle rounds up - so division by zero never occurs.

## Complexity

- **Time:** `O(n log M)` where `M = max(candies) <= 10^7` - at most about 24 feasibility checks, each a full pass over `candies`.
- **Space:** `O(1)` beyond the input.

## Edge cases

- Total candies less than `k`: even `c = 1` fails, so the answer is 0.
- `k = 1`: the answer is `max(candies)`.
- A single pile: the answer is `candies[0] // k`.
- Piles smaller than the candidate `mid` contribute 0, which the floor division already handles.
- `k` up to `10^12`: the sum of portions must be compared as a 64-bit value.
