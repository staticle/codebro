Find the length of the longest strictly increasing contiguous subarray. This is not the classic LIS: `[1, 3, 5, 7]` is increasing inside `[1, 3, 5, 4, 7]` but not continuous. With `n` up to $10^4$ an $O(n^2)$ solution would still pass, which is exactly the trap: scanning from every starting index, or reusing the subsequence DP that allows gaps, does far more work than needed. A run can only break at an adjacent descent, so one left-to-right pass is enough.

## Approach

Track `cnt`, the length of the increasing run ending at the current index, and the best `ans`. Start with `cnt = ans = 1`. For `i = 1 .. n-1`: if `nums[i-1] < nums[i]`, extend the run (`cnt++`) and update `ans = max(ans, cnt)`; otherwise reset `cnt = 1`. The comparison is strict - equal neighbours break the run.

A sliding window with two pointers is tempting, but there is nothing to shrink gradually: the moment two neighbours are not increasing, every run that started earlier is dead, so the left edge can jump straight to the current index. The single counter already carries all the window state.

```text
ans = 1
cnt = 1
for i in 1 .. n-1:
    if nums[i-1] < nums[i]:
        cnt += 1
        ans = max(ans, cnt)
    else:
        cnt = 1
return ans
```

After processing `i`, `cnt` is the length of the longest strictly increasing run ending at `i`. If `nums[i-1] < nums[i]`, any run ending at `i-1` extends by `i`, and no longer run can end at `i` because it would have to include `i-1`; otherwise no run ending at `i` can be longer than 1. Taking the maximum over all endpoints gives exactly the longest run.

## Complexity

- **Time:** `O(n)` - a single pass.
- **Space:** `O(1)`.

## Edge cases

- One element: 1.
- All equal: 1, because the run must be strictly increasing.
- Strictly decreasing: 1.
- Fully increasing: `n`.
- Negative values are fine - only adjacent comparisons are used.
- `nums` is non-empty by the constraints.
