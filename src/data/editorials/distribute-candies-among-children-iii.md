Count the ways to split `n` identical candies among three children so that no child gets more than `limit`. Here $n$ and `limit` are as large as $10^8$, so enumerating pairs of shares - even a single loop of length `n` - is far too slow. The naive trap is a double loop `for x: for y:`, which is $O(n^2)$; the intended solution is a closed form.

## The key observation

Ignoring the cap, the number of nonnegative solutions of `x + y + z = n` is the stars-and-bars count $\binom{n+2}{2}$. Enforce the cap by inclusion-exclusion over the three children:

- one child over `limit`: subtract, for each child, solutions with `x >= limit + 1`, i.e. $\binom{n - limit + 1}{2}$ when `n > limit`;
- two children over `limit`: add back, for each pair, $\binom{n - 2\,limit}{2}$ when `n >= 2\,limit + 2`;
- three children over `limit`: impossible once `n <= 3 limit`, and if `n > 3 limit` there are no solutions at all, so return 0 up front.

## Approach

Compute the three binomial terms directly. Only $\binom{m}{2} = m(m-1)/2$ is needed, so no factorials or modular arithmetic are involved.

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

Inclusion-exclusion is exact: let $A_x$ be the triples with `x > limit`, and similarly $A_y$, $A_z$. The unrestricted count minus $|A_x| + |A_y| + |A_z|$, plus the pairwise intersections, minus the triple intersection, equals the number of triples in none of them. Each $|A_x|$ is a stars-and-bars count after substituting `x' = x - limit - 1`, and similarly for the intersections; symmetry makes the three terms of each size equal. When `n > 3 limit` the cap cannot be met at all.

## Complexity

- **Time:** $O(1)$ - a constant number of arithmetic operations.
- **Space:** $O(1)$.

## Edge cases

- `n > 3 * limit`: returns 0.
- `n = 3 * limit`: exactly one distribution, `(limit, limit, limit)`; the formula cancels to 1.
- `limit >= n`: the cap never binds and the answer is $\binom{n+2}{2}$.
- `n = 1`: three distributions, one candy to one child.
- Large inputs: intermediate counts reach about $5 \cdot 10^{15}$ for $n = 10^8$, which fits in a signed 64-bit integer but not in a 32-bit one.
