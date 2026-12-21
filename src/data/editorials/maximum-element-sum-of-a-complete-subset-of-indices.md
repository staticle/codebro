The array is 1-indexed, and a subset is complete when every pair of chosen indices has a product that is a perfect square; we maximize the sum of the chosen values. With `n` up to `10^4`, checking all pairs or all subsets is hopeless. The pair condition hides a strong equivalence relation, and since all values are positive, the best subset in a class is the whole class.

## The key observation

Write each index as `a * p^2` with `a` squarefree - its squarefree kernel. For two indices `i = a p^2` and `j = b q^2`, the product `i * j = a b (p q)^2` is a square iff `a b` is a square. Since `a` and `b` are squarefree, that happens iff `a == b`. So the indices split into groups by kernel, every complete subset lies inside one group, and each group is itself complete. The answer is the largest group sum.

## Approach

- For every base `k` from 1 to `n`, sum `nums[k * j^2 - 1]` while `k * j^2 <= n`.
- Take the maximum over all `k`.
- Non-squarefree `k` merely sums part of the group of `squarefree(k)`; because all values are positive, that partial sum cannot beat the full group, so the maximum is unchanged.

```text
ans = 0
for k in 1 .. n:
    total = 0
    j = 1
    while k * j * j <= n:
        total += nums[k * j * j - 1]
        j += 1
    ans = max(ans, total)
return ans
```

The inner loop enumerates exactly the indices whose squarefree kernel equals the kernel of `k`, in increasing order, stopping at the array bound. For squarefree `k` this is the entire group, whose sum is the best complete subset by positivity. Every index belongs to a group with squarefree kernel `a <= n`, and the iteration `k = a` visits that group fully, so the maximum over all `k` equals the maximum group sum. Any complete subset is contained in a single group, so no subset can exceed that maximum.

## Complexity

- **Time:** `O(n)` total - the work is `sum_{k=1}^{n} floor(sqrt(n/k))`, which is `sqrt(n)` times a harmonic-like sum and bounded by `O(n)`.
- **Space:** `O(1)` extra.

## Edge cases

- `n = 1`: the only group is `{1}`, answer `nums[0]`.
- All indices perfect squares: they form one group with kernel 1.
- A prime index `p` is alone unless multiples of `p^2` exist within `n`.
- Values up to `10^9` with up to `10^4` indices: sums reach `10^13`, so use 64-bit arithmetic (Python integers are unbounded).
- Every `k` has at least `j = 1`, so `ans` is never `0` for positive values.
