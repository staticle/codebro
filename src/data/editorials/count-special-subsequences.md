Count quadruples of indices `p < q < r < s` with at least one element between each consecutive pair and `nums[p] * nums[r] == nums[q] * nums[s]`. With `n` up to 1000, the quadruple loop is `O(n^4)` - about 10^12 - so it is the naive trap. Comparing products directly also risks overflow in 32-bit languages, but the real difficulty is the index-gap constraints, which are easy to off-by-one.

## The key observation

The product condition is a ratio equality: `nums[p] / nums[q] == nums[s] / nums[r]`, since all values are positive. Normalize each side by the gcd of its pair - store `(s/g, r/g)` and look up `(p/g, q/g)`; two reduced ordered pairs are equal exactly when the ratios are. Fixing `q`, the valid `(r, s)` pairs satisfy `r >= q + 2` and `s >= r + 2`, while the valid `p` satisfy `p <= q - 2`. So sweep `q` from left to right, maintaining a multiset of normalized `(r, s)` pairs, query it for each `p`, then drop the pairs whose `r` became too small.

## Approach

Seed the multiset with all `(r, s)` for `r` from 4 and `s >= r + 2`. Then for each `q` from 2 up to `n - 5`: add the counts for all `p < q - 1`; afterwards remove all `(r, s)` with `r = q + 2` (exactly those with `s >= q + 4`), ready for `q + 1`.

```text
cnt = multiset of normalized (r, s) pairs, r in [4, n-3], s in [r+2, n-1]
ans = 0
for q in 2..n-5:
    for p in 0..q-2:
        g = gcd(nums[p], nums[q])
        ans += cnt[(nums[p]/g, nums[q]/g)]
    for s in q+4..n-1:
        g = gcd(nums[q+2], nums[s])
        cnt[(nums[s]/g, nums[q+2]/g)] -= 1
return ans
```

Invariant: entering iteration `q`, `cnt` holds, for every pair `(r, s)` with `r >= q + 2` and `s >= r + 2`, exactly one entry of its normalized ratio. Initially `q = 2` and the seeded pairs all have `r >= 4 = q + 2`. Each lookup for `p <= q - 2` adds the number of stored `(r, s)`, and every resulting quadruple satisfies all three gap conditions; the ratio test is exact because reducing by the gcd makes the pair representation canonical. Removing `r = q + 2` after the lookups restores the invariant for `q + 1`. Every quadruple has a unique `q`, so it is counted exactly once.

## Complexity

- **Time:** `O(n^2 log V)` - `O(n^2)` insertions, removals and lookups, each with a gcd on values up to `V = 1000`.
- **Space:** `O(n^2)` entries in the worst case, bounded by the number of distinct reduced ratios, at most `V^2`.

## Edge cases

- Minimum `n = 7`: only `(0, 2, 4, 6)` is possible.
- All elements equal: every gapped quadruple counts, and the total needs 64-bit arithmetic.
- Distinct values: few ratios collide, so the answer is small.
- Ratios such as `2/3` and `4/6` must share a key - gcd normalization handles it.
- Loop bounds: `q` stops at `n - 5` because `r` and `s` need two elements after it.
