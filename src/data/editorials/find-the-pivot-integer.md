Given a positive integer `n`, find the pivot `x` where the sum from `1` to `x` equals the sum from `x` to `n`, or return `-1` if none exists. At most one pivot is guaranteed. With `n <= 1000`, even the naive approach of recomputing both sums for every `x` fits in time, but the reference avoids the quadratic work by comparing closed forms.

The naive traps are an off-by-one in the ranges - both sums include `x` itself - and integer division. Solving $x^2 = n(n+1)/2$ requires a square root and an exactness check, which invites floating-point mistakes. The reference sidesteps both.

## The key observation

Twice the left sum is $(1 + x)x$, and twice the right sum is $(x + n)(n - x + 1)$: the right sum has $n - x + 1$ terms averaging $(x + n)/2$. Since doubling is injective, the two original sums are equal exactly when

$$(1 + x)x = (x + n)(n - x + 1).$$

That comparison uses only integer multiplication, so there is no rounding. Also, as `x` grows the left sum strictly increases and the right sum strictly decreases, so there is at most one solution - the guarantee is consistent with that, and the first match in a scan is the only one.

## Approach

The reference simply loops `x` from `1` to `n`, checks the doubled-sum identity, and returns the first `x` that satisfies it; if the loop ends, it returns `-1`.

```text
for x = 1..n:
    if (1 + x) * x == (x + n) * (n - x + 1):
        return x
return -1
```

The identity is an exact restatement of the pivot condition, as shown above, so every returned `x` is a valid pivot. Conversely, if an `x` is a pivot its sums are equal and therefore the products are equal, so no pivot is missed. Uniqueness means returning the first match is safe; monotonicity explains why no later `x` could match after an earlier one has.

## Complexity

- **Time:** $O(n)$ - one comparison per candidate.
- **Space:** $O(1)$.

## Edge cases

- `n = 1` - `x = 1` gives $2 = 2$, so it returns `1`.
- `n = 8` - returns `6`, since both sides sum to `21`.
- `n = 4` - no integer satisfies the identity, so it returns `-1`.
- `x = n` - the right sum is just `n`; this matches only when `n = 1`.
- The largest products for `n = 1000` are around $10^6$, well within a 32-bit integer, so no overflow handling is needed.
