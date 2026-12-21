Count triples `(x, y, z)` with `x + y + z = n` and each share at most `limit`. With $n \le 10^6$, an $O(n^2)$ double loop is out, but an $O(n)$ scan is actually feasible: fix `x`, then count pairs `y + z = n - x` with both in `[0, limit]`. The reference goes further and uses a closed form, which is also what the $10^8$ variant needs.

## The key observation

The unrestricted count is $\binom{n+2}{2}$. Inclusion-exclusion removes the cases where a child exceeds `limit`: for each of the 3 children subtract $\binom{n - limit + 1}{2}$ when `n > limit`, and add back $\binom{n - 2 limit}{2}$ for each of the 3 pairs when `n >= 2 limit + 2`. If `n > 3 limit` the answer is 0.

The $O(n)$ alternative is a useful sanity check: for `x` from `max(0, n - 2 limit)` to `min(limit, n)`, the number of valid `(y, z)` is `min(limit, n - x) - max(0, n - x - limit) + 1`. Summing that is linear and would pass at $10^6$, but the formula is constant time and does not depend on the constraint.

## Approach

```text
distributeCandies(n, limit):
    if n > 3 * limit:
        return 0
    ans = (n + 2) * (n + 1) / 2
    if n > limit:
        m = n - limit + 1
        ans -= 3 * m * (m - 1) / 2
    if n - 2 >= 2 * limit:
        m = n - 2 * limit
        ans += 3 * m * (m - 1) / 2
    return ans
```

The first term counts every nonnegative triple. For a fixed child, the over-limit triples are counted after the shift `x' = x - limit - 1`, a bijection to the nonnegative solutions of `x' + y + z = n - limit - 1`; the three children are symmetric. Adding back the pairwise intersections corrects the double subtraction, and the triple intersection is empty because `n <= 3 limit`. Hence the result counts exactly the triples respecting every cap.

## Complexity

- **Time:** $O(1)$.
- **Space:** $O(1)$.

## Edge cases

- `n > 3 * limit`: returns 0.
- `n = 3 * limit`: exactly one split.
- `limit >= n`: the cap never binds.
- `n = 2 limit + 2`: the pair term kicks in exactly at its boundary.
- Counts exceed a signed 32-bit integer for large `n` (about $5 \cdot 10^{11}$ at $n = 10^6$), so the reference uses 64-bit arithmetic.
