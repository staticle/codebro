This is the same pair definition as the easy version - `nums1[i]` divisible by `nums2[j] * k` - but now `n` and `m` reach $10^5$ and values reach $10^6$, so the double loop is $10^{10}$ pairs and is the trap. The condition can be rewritten: `nums1[i]` must be divisible by `k`, and then `nums2[j]` must divide `nums1[i] / k`. Counting multiples over a bounded value range costs a harmonic number of steps, which is fast enough.

## The key observation

If `k` divides `nums1[i]`, then `nums1[i] % (nums2[j] * k) == 0` is equivalent to `(nums1[i] / k) % nums2[j] == 0`. So after normalizing every `nums1` value by `k` (dropping the ones `k` does not divide), each distinct `nums2` value `x` pairs with every normalized value that is a multiple of `x`. Enumerating multiples of `x` up to the maximum normalized value `M` takes `M / x` steps, and summing over all `x` gives $M \cdot H_M = O(M \log M)$ with `M <= 10^6`.

## Approach

- Build `cnt1`, the frequency of each normalized value `x / k` for `nums1` elements divisible by `k`; return 0 if it is empty.
- Build `cnt2`, the frequency of each value in `nums2`.
- Let `mx` be the largest key of `cnt1`; for every `(x, v)` in `cnt2`, sum `cnt1[y]` over multiples `y = x, 2x, ...` up to `mx`, multiply the sum by `v`, and add it to the answer.

```text
cnt1 = Counter(x // k for x in nums1 if x % k == 0)
if cnt1 is empty: return 0
cnt2 = Counter(nums2)
ans = 0
mx = max(keys of cnt1)
for x, v in cnt2:
    s = sum(cnt1[y] for y in range(x, mx + 1, x))
    ans += s * v
return ans
```

A pair `(i, j)` is good exactly when `k` divides `nums1[i]` and `nums2[j]` divides `nums1[i] / k`. For a fixed value `x` of `nums2`, the matching normalized values are precisely the multiples of `x`, with multiplicity `cnt1[y]`, so `s` counts the matching `nums1` indices; multiplying by `cnt2[x]` counts all index pairs with that value. Summing over the distinct values of `nums2` covers every good pair exactly once. The answer can reach $10^{10}$, so 64-bit arithmetic is required.

## Complexity

- **Time:** `O(n + m + M log M)`, where `M = max(nums1) / k <= 10^6`.
- **Space:** `O(n + m)` for the two frequency maps.

## Edge cases

- No `nums1` value divisible by `k` (including `k` larger than every value) returns 0.
- `x > mx`: the multiple range is empty and the value contributes nothing.
- Duplicates are handled by the multiplicities on both sides.
- The result exceeds 32 bits, which is why the reference signatures return `long`.
