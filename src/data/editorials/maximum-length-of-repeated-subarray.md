Two integer arrays are given, and we need the length of the longest subarray that appears contiguously in both. With lengths up to 1000, the naive approach - try every pair of starting positions and extend while elements match - costs `O(mn * min(m, n))`, about a billion comparisons in the worst case. The structure to exploit is that a repeated subarray is a common suffix of some two prefixes.

## The key observation

Let `f[i][j]` be the length of the longest common suffix of `nums1[:i]` and `nums2[:j]` - that is, the longest common subarray ending exactly at `nums1[i-1]` and `nums2[j-1]`. If the two last elements differ, no common suffix can end at both positions, so the value is `0`. If they are equal, any common suffix ending there is a common suffix of the shorter prefixes extended by this element, so `f[i][j] = f[i-1][j-1] + 1`. Every repeated subarray ends at some pair of positions, so the answer is the maximum table value.

## Approach

Allocate an `(m + 1) x (n + 1)` table of zeros; row and column zero represent an empty prefix and make the recurrence work at the borders without special cases. Fill it in row-major order:

- If `nums1[i-1] == nums2[j-1]`, set `f[i][j] = f[i-1][j-1] + 1` and update the running maximum.
- Otherwise leave `f[i][j]` at zero.

Return the maximum seen.

```text
f = (m+1) x (n+1) zeros
ans = 0
for i in 1..m:
    for j in 1..n:
        if nums1[i-1] == nums2[j-1]:
            f[i][j] = f[i-1][j-1] + 1
            ans = max(ans, f[i][j])
return ans
```

Correctness follows by induction on `i + j`. When the last elements differ, a common suffix ending at both positions would need equal final elements, so `0` is exact. When they are equal, removing that shared final element from any common suffix leaves a common suffix of `nums1[:i-1]` and `nums2[:j-1]`, and conversely any such suffix can be extended by the equal pair. The longest is therefore `f[i-1][j-1] + 1`. Taking the maximum over all ending positions covers every common subarray, since each has a unique last pair of positions.

## Complexity

- **Time:** `O(mn)` - one constant-time transition per cell.
- **Space:** `O(mn)` for the table, reducible to `O(n)` with a rolling row because a cell only reads the previous row's diagonal neighbor.

## Edge cases

- No common element: every cell stays `0`, answer `0`.
- Identical arrays: the answer is `min(m, n)`, the whole shorter array.
- Arrays of different lengths: the table is rectangular and handles both orders.
- All zeros: zeros are ordinary values here, and a long run matches like any other value.
- Single-element arrays: either `1` when equal or `0`.
- Values are small integers (up to 100), but the DP does not depend on that; it also works for arbitrary values.
