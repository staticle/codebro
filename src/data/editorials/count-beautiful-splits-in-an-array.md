Count the splits `i < j` of `nums` into `nums1 = nums[0:i]`, `nums2 = nums[i:j]`, `nums3 = nums[j:n]` where `nums1` is a prefix of `nums2` or `nums2` is a prefix of `nums3`. With `n` up to 5000 there are about 12.5 million splits; comparing subarrays with slicing at each split would be O(n^3) and is the trap. Rolling hashes with collisions, or per-split element loops, are the other common mistakes.

## The key observation

Both conditions are longest-common-prefix questions on suffixes. Precompute `lcp[a][b]`, the length of the longest common prefix of the suffixes starting at `a` and `b`: if `nums[a] == nums[b]` then `lcp[a][b] = lcp[a+1][b+1] + 1`, otherwise 0, filled from the end. Then `nums1` is a prefix of `nums2` exactly when `i <= j - i` and `lcp[0][i] >= i`, and `nums2` is a prefix of `nums3` exactly when `j - i <= n - j` and `lcp[i][j] >= j - i`.

## Approach

- Allocate an `(n+1) x (n+1)` table of zeros; the extra row and column are the empty-suffix base case.
- Fill it backwards: for `i` from `n-1` down to 0, for `j` from `n-1` down to `i+1`, copy the diagonal plus one when the elements match.
- Enumerate every split `(i, j)` with `1 <= i < j <= n-1`, evaluate the two conditions with short-circuit length checks, and add 1 if either holds.

```text
n = length(nums)
lcp = (n + 1) x (n + 1) zeros
for i from n-1 down to 0:
    for j from n-1 down to i+1:
        if nums[i] == nums[j]:
            lcp[i][j] = lcp[i + 1][j + 1] + 1

ans = 0
for i in 1..n-2:
    for j in i+1..n-1:
        a = i <= j - i and lcp[0][i] >= i
        b = j - i <= n - j and lcp[i][j] >= j - i
        ans += a or b
return ans
```

The lcp invariant is that `lcp[a][b]` equals the number of matching elements starting at `a` and `b`, proved by induction from the end of the array: equal heads reduce to the next pair, unequal heads give 0. A string of length `L` is a prefix of another exactly when the other is at least as long and the LCP reaches `L`, which is what each condition checks. Every split is visited once, and adding `a or b` counts it once even when both prefix relations hold.

## Complexity

- **Time:** `O(n^2)` - the table and the split enumeration each do quadratic work.
- **Space:** `O(n^2)` - 25 million entries at `n = 5000`.

## Edge cases

- `n < 3`: no split exists and the loops do not run, so the answer is 0.
- All elements equal: every split is beautiful and both conditions hold.
- `nums1` longer than `nums2`: the length check fails before the LCP is trusted.
- `nums2` longer than `nums3`: same for the second condition.
- A split where both conditions hold: counted once.
- Zeros as values: handled like any other value.
