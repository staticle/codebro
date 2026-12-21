We must split an integer `n` into `n` ones by repeatedly cutting a number `x` into two positive parts `a` and `b` with `a + b = x`, paying `a * b` per cut, and minimize the total cost. With `n` up to `5 * 10^7`, any solution that enumerates split orders or runs a DP over values is out of the question — the trap is reaching for a memoized recursion like `cost(x) = min over a+b=x of a*b + cost(a) + cost(b)`. The reference solution returns a closed form, because the cost turns out to be the same for every strategy.

## The key observation

Think of the final `n` ones as unit blocks. Splitting `x` into `a` and `b` costs `a * b`, which is exactly the number of pairs with one block from the `a` side and one from the `b` side. Every unordered pair of final ones is separated by exactly one cut — the first cut in the recursion tree where the two blocks fall on different sides — so each pair contributes to the cost exactly once, no matter how the cuts are ordered.

## Approach

The total cost is therefore always `C(n, 2) = n(n-1)/2`, and the minimum equals it. Return the formula directly.

```text
return n * (n - 1) / 2
```

Formally, by induction on `n`: a single one costs 0, matching the formula. For `n > 1`, any first split into `a + b = n` costs `a*b` plus `a(a-1)/2` and `b(b-1)/2` by the induction hypothesis, which sums to `((a+b)^2 - (a+b))/2 = n(n-1)/2` — independent of `a` and `b`. So every strategy pays the same total and the minimum is that value. This also explains why part I, where cuts are forced into a particular order, has the same answer.

## Complexity

- **Time:** `O(1)`.
- **Space:** `O(1)`.

## Edge cases

- `n = 1`: already a single one; no operations; the formula gives 0.
- `n = 2`: one split, cost `1 * 1 = 1`; the formula gives 1.
- Magnitude: for `n = 5 * 10^7` the answer is about `1.25 * 10^15`, which needs 64-bit integers; in a 32-bit language compute `n / 2 * (n - 1)` when `n` is even to avoid overflowing the intermediate product.
- Odd versus even `n` makes no difference; the formula is uniform.
- No recursion or simulation is needed, and none is possible at this scale.
