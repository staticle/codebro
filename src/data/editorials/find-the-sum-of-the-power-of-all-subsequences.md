For every subsequence `A` of `nums`, its power is the number of subsequences of `A` with sum `k`; we want the sum of those powers. `n <= 100` and `k <= 100`, so there are `2^n` subsequences - enumerating them and recounting inside each is hopeless. The reference swaps the order of counting.

## The key observation

The double sum counts pairs: `sum over A of (number of B subsequence of A with sum k)` is the number of pairs `(A, B)` where `B` is a subsequence of `A` (itself a subsequence of `nums`) with `sum(B) = k`. For each element of `nums` there are three states in such a pair:

- not in `A` - one way;
- in `A` but not in `B` - one way;
- in both `A` and `B` - one way, and it adds its value to `B`'s sum.

So a DP over elements and `B`'s sum is enough.

## Approach

Let `f[i][j]` be the number of pairs `(A, B)` using the first `i` elements with `sum(B) = j`, and `f[0][0] = 1`. For element `x`:

`f[i][j] = 2 * f[i-1][j] + (j >= x ? f[i-1][j-x] : 0)`.

The doubled term covers the two sum-neutral states (excluded from `A`, or in `A` but not `B`); the shifted term covers `x` in both. The answer is `f[n][k]` modulo `10^9+7`. The reference keeps the full table; a rolling row works too, since row `i` depends only on row `i-1`.

```text
f = [[0] * (k + 1) for _ in range(n + 1)]
f[0][0] = 1
for i, x in enumerate(nums, 1):
    for j in 0..k:
        f[i][j] = 2 * f[i-1][j] % MOD
        if j >= x:
            f[i][j] = (f[i][j] + f[i-1][j - x]) % MOD
return f[n][k]
```

Why correct: each pair over the first `i` elements either excludes `x` from `A`, includes `x` in `A` but not `B`, or includes it in both - disjoint and exhaustive cases, matching the three terms. Induction on `i` gives the claim, and at `i = n`, `j = k` the pairs counted are exactly the ones contributing to the original double sum.

## Complexity

- **Time:** `O(nk)` - two transitions per state.
- **Space:** `O(nk)` for the table (`O(k)` with a rolling row).

## Edge cases

- `k` larger than `sum(nums)`: `f[n][k] = 0`.
- Elements larger than `k`: the shifted branch never fires, so they only double the count.
- `nums = [k]`: one pair, answer 1.
- No subsequence sums to `k`: 0.
- Counts grow exponentially in `n`, so every addition is reduced modulo `10^9+7`.
