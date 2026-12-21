`nums1` and `nums2` both have length `n`, and for every index `i` you must put either `nums1[i]` or `nums2[i]` into `nums3[i]`. Maximize the length of the longest non-decreasing contiguous subarray of `nums3`. With `n` up to $10^5$, searching all subarrays and all choices is too slow, and greedily picking the smaller value at each index is wrong: for `nums1 = [5, 100, 6]` and `nums2 = [1, 7, 7]` the greedy array `[1, 7, 6]` has run length 2, while `[5, 7, 7]` has 3.

## Approach

- Keep two running values after processing index `i`: `f` is the longest non-decreasing subarray ending at `i` when `nums3[i] = nums1[i]`, and `g` is the same when `nums3[i] = nums2[i]`. Both start at 1 for `i = 0`.
- For each next index, reset `ff = gg = 1` - a single element is always a valid subarray - then extend: if `nums1[i] >= nums1[i-1]`, `ff = max(ff, f + 1)`; if `nums1[i] >= nums2[i-1]`, `ff = max(ff, g + 1)`; symmetrically for `gg` with `nums2[i]` as the current value.
- Assign `f, g = ff, gg` and update `ans = max(ans, f, g)`.

```text
f = g = ans = 1
for i from 1 to n - 1:
    ff = gg = 1
    if nums1[i] >= nums1[i - 1]: ff = max(ff, f + 1)
    if nums1[i] >= nums2[i - 1]: ff = max(ff, g + 1)
    if nums2[i] >= nums1[i - 1]: gg = max(gg, f + 1)
    if nums2[i] >= nums2[i - 1]: gg = max(gg, g + 1)
    f, g = ff, gg
    ans = max(ans, f, g)
return ans
```

The invariant is that `f` equals the maximum length of a non-decreasing subarray ending at `i` whose last value is `nums1[i]`, and `g` the same for `nums2[i]`. Any such subarray either has length one or extends one ending at `i - 1` whose last value is at most the current one; that previous value was chosen from exactly `{nums1[i-1], nums2[i-1]}`, and all four combinations are tried. Keeping only the maximum length per choice is safe because the last value is fixed by the choice: a longer prefix can always be extended wherever a shorter one can. Taking the maximum over every state and index therefore equals the best over all choices of `nums3`.

## Complexity

- **Time:** $O(n)$ - a constant number of comparisons per index.
- **Space:** $O(1)$ beyond the input.

## Edge cases

- `n = 1`: the answer is `1`.
- Strictly decreasing values in both arrays: every run has length `1`.
- Equal values are allowed - the comparison is `>=`, not `>`.
- Both arrays identical: the problem reduces to the longest non-decreasing subarray of one array.
- A choice that breaks a run at `i` can restart at `i` with length `1`, which the reset to `ff = gg = 1` handles.
