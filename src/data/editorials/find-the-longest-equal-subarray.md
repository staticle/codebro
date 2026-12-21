Given `nums` and `k`, we may delete at most `k` elements from anywhere in the array and want the longest equal subarray that remains - a contiguous block of one repeated value. The empty subarray is allowed, but with `n >= 1` we can always keep one element, so the answer is at least 1. With `n` up to `10^5`, testing every window and counting its values is `O(n^2)`. The usual trap is assuming the block must already be a run of equal elements in the original array: it need not, because the elements between two equal copies can simply be deleted.

## The key observation

Fix a value `x` and a window `[l, r]` containing `c` copies of `x`. Deleting the other `r-l+1-c` elements of the window leaves those `c` copies contiguous, so the window is feasible whenever `r-l+1-c <= k`. Conversely, if a final equal block has `c` copies of `x`, those copies come from some window of the original array whose non-`x` elements were deleted, so that window satisfies the same inequality. The answer is the maximum `c` over all windows with `window length - count of the most frequent value <= k`.

## Approach

Sweep a sliding window with a frequency map, a left pointer `l`, and `mx`, the largest frequency ever seen:

- For each `r`, increment `cnt[nums[r]]` and update `mx`.
- If `r - l + 1 - mx > k`, decrement `cnt[nums[l]]` and advance `l` by one.
- Return `mx`.

`mx` is never recomputed downward. That is deliberate: the window only ever needs to grow, so a stale `mx` is a harmless upper bound on the true maximum frequency, and the check becomes conservative in the right direction.

```text
cnt = {}
mx = 0
l = 0
for r in 0..n-1:
    cnt[nums[r]] += 1
    mx = max(mx, cnt[nums[r]])
    if (r - l + 1) - mx > k:
        cnt[nums[l]] -= 1
        l += 1
return mx
```

Two invariants. First, `mx` never exceeds the answer: it only increases when the just-added element's count does, and just before that increase the window satisfied `W - mx <= k`, so one more element gives `W' - mx' <= k` for the new maximum - a genuinely feasible window. Second, `l` never passes the start `s` of an optimal window `[s, t]` before `t`: if `l = s` advanced at some `r <= t`, then `W - mx > k`; since `mx` is at least the window's true maximum frequency, the true cost `W - true_max` is also greater than `k`; but `[s, r]` is contained in `[s, t]` and has at most as many non-majority elements, at most `k` - contradiction. At `r = t` the algorithm's window contains `[s, t]`, so `mx` is at least the optimal count. Hence `mx` equals the answer.

## Complexity

- **Time:** `O(n)` - each index enters and leaves the window once.
- **Space:** `O(d)` for the frequency map, `d` distinct values.

## Edge cases

- `k = 0`: the answer is the longest existing run.
- All elements equal: the whole array, `n`.
- `k >= n`: still the maximum frequency, since keeping copies of the most common value is best.
- Many distinct values with a large `k`: the answer is the maximum frequency.
- A window that shrinks back to size one: `mx` stays valid because a single element is always feasible.
- Values are bounded by `n`, but the map handles any range.
