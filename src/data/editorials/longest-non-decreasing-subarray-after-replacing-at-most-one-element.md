You may replace at most one element with any integer value, and want the longest non-decreasing subarray afterwards. With `n` up to `10^5`, testing every candidate replacement against every window is out; the trick is that run lengths around each index can be precomputed once.

## The key observation

The replacement value is unbounded - any integer - so a window that spans the replaced index `i` is feasible exactly when `nums[i-1] <= nums[i+1]`: then some value `v` fits between the two neighbors. If the neighbors are out of order, the window cannot use both sides and only the longer single side survives.

## Approach

1. Compute `left[i]`: the length of the longest non-decreasing run ending at `i`, by extending the previous run when `nums[i] >= nums[i-1]`.
2. Compute `right[i]`: the length of the longest non-decreasing run starting at `i`, scanning right to left.
3. Seed the answer with `max(left)` - the no-replacement case.
4. For each index `i`, let `a = left[i-1]` and `b = right[i+1]` (0 at the borders). If `nums[i-1] > nums[i+1]`, only one side can be kept, so try `a + 1` and `b + 1`; otherwise the whole `a + 1 + b` window works.

```text
left[i] = 1; right[i] = 1
for i = 1 .. n-1:
    if nums[i] >= nums[i-1]: left[i] = left[i-1] + 1
for i = n-2 .. 0:
    if nums[i] <= nums[i+1]: right[i] = right[i+1] + 1
ans = max(left)
for i = 0 .. n-1:
    a = (i > 0 ? left[i-1] : 0)
    b = (i < n-1 ? right[i+1] : 0)
    if i > 0 and i < n-1 and nums[i-1] > nums[i+1]:
        ans = max(ans, a + 1, b + 1)
    else:
        ans = max(ans, a + b + 1)
return ans
```

The invariant is that `left[i]` and `right[i]` capture the maximal runs on each side of `i` exactly, so any window obtained by replacing `i` decomposes into a suffix run ending at `i-1`, the replaced cell, and a prefix run starting at `i+1`. The loop considers every candidate index with maximal side runs, and the feasibility test `nums[i-1] <= nums[i+1]` decides whether both sides join; because replacement is "at most one", `max(left)` already covers using no replacement, and no case is missed.

## Complexity

- **Time:** $O(n)$ - three linear passes.
- **Space:** $O(n)$ for the two arrays.

## Edge cases

- `n == 1`: the answer is 1.
- Already non-decreasing: the answer is `n`; no replacement is used.
- All elements equal: every window is non-decreasing.
- Border indices: `a` or `b` is 0, leaving a one-sided window.
- `[1, 2, 3, 1, 2]`: bridging fails at index 3 (`3 > 2`), and the answer 4 comes from keeping the left run and replacing the tail with a large value.