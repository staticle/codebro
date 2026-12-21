Count the ways to split `n` candies among three children with each share at most `limit`. The constraints are tiny ($n \le 50$), so the naive trap is not performance but correctness: a triple loop is tempting, while the reference solution uses the same closed form as the larger variants.

## The key observation

Without the cap, `x + y + z = n` has $\binom{n+2}{2}$ nonnegative solutions. The cap is enforced by inclusion-exclusion: subtract the triples where one child exceeds `limit`, add back those where two do, and note that three over-limit children are impossible when `n <= 3 limit` (and when `n > 3 limit` there are no valid splits at all).

For one child, substituting `x' = x - limit - 1` leaves `x' + y + z = n - limit - 1`, giving $\binom{n - limit + 1}{2}$ when `n > limit`; symmetry multiplies by 3. For two children, the same substitution gives $\binom{n - 2 limit}{2}$ when `n >= 2 limit + 2`, again times 3.

## Approach

Evaluate the formula in $O(1)$ with integer arithmetic. It is worth doing even here: with `n <= 50` a triple loop visits at most about $1.3 \cdot 10^5$ triples and would also pass, but the formula is exact, has no loop, and is the same code that scales to the harder variants of this problem.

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

The inclusion-exclusion is exact by the standard argument: every invalid triple with exactly one over-limit child is counted once in the first subtraction and not added back, every triple with exactly two is subtracted three times (once per child) and added back once for its pair, and triples with three over-limit children do not exist under `n <= 3 limit`. So the final count includes exactly the valid triples.

## Complexity

- **Time:** $O(1)$.
- **Space:** $O(1)$.

## Edge cases

- `n > 3 * limit`: no valid split, returns 0.
- `n = 3 * limit`: one split, all shares equal to `limit`.
- `limit >= n`: the cap never binds, so the answer is $\binom{n+2}{2}$.
- `n = 1`: three splits.
- Small values never overflow 32-bit here, but the same formula is used for larger inputs elsewhere.
