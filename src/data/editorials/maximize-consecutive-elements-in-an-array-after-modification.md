Each element may be raised by at most one; then choose a subset that is consecutive after sorting. Sorting is clearly the right first step, but a plain "extend the run when the gap is 1" scan fails: with duplicates and gaps of 2, whether the previous value was kept or incremented changes what can follow. With `n` up to `10^5`, a two-state DP along the sorted array resolves that cleanly.

## The key observation

Process values in sorted order and remember, for the previous value `prev`, two best run lengths: `f0` = longest consecutive run ending exactly at `prev` (previous kept unchanged), `f1` = longest run ending at `prev + 1` (previous was incremented). Every decision about the current value `x` depends only on these two numbers and on whether `x` is `prev`, `prev + 1`, `prev + 2`, or further away.

## Approach

- Sort `nums`.
- Start with `prev = -infinity`, `f0 = f1 = 1`, `ans = 1`.
- For each `x`, update the pair by case:
  - `x == prev`: two equal values cannot both stay at `x`, but the duplicate can become `x + 1`, so `f1 = f0 + 1` (`f0` is unchanged).
  - `x == prev + 1`: extend both runs - `f0 += 1` (kept at `x`) and `f1 += 1` (raised to `x + 1`).
  - `x == prev + 2`: only the run that ended at `prev + 1` can continue - `f0 = f1 + 1` - and a fresh raised run starts: `f1 = 1`.
  - Otherwise: no run can cross the gap, so `f0 = f1 = 1`.
- Update `ans` and `prev`.

```text
sort nums
ans = 1, prev = -infinity, f0 = f1 = 1
for x in nums:
    if x == prev:        f1 = f0 + 1
    elif x == prev + 1:  f0 += 1; f1 += 1
    elif x == prev + 2:  f0 = f1 + 1; f1 = 1
    else:                f0 = f1 = 1
    ans = max(ans, f0, f1)
    prev = x
return ans
```

The invariant is that after handling `x`, `f0` is the longest consecutive run ending at `x` and `f1` the longest ending at `x + 1`, considering only processed elements and respecting the at-most-one increase. Each case enumerates the only ways `x` can join a previous run: unchanged after a run at `x - 1` (the `f0` of `prev` when `x == prev + 1`), raised after a run at `x - 1` (the `f1` of `prev` when `x == prev + 2`), raised after a duplicate run at `x` (`f0 + 1` when `x == prev`), or alone. Taking the maximum over both states at every step covers every possible end value, so `ans` is the best run anywhere.

## Complexity

- **Time:** `O(n log n)` - dominated by sorting; the DP is linear.
- **Space:** `O(1)` beyond the sorted array.

## Edge cases

- One element: answer `1`.
- All equal (`[5,5,5,5]`): answer `2` - one stays `5`, one becomes `6`.
- No close values (`[1,4,7,10]`): every case resets, answer `1`.
- Duplicates followed by `x + 1` or `x + 2` values exercise the `f1` state; skipping it would undercount.
- Gaps of exactly 2 are still bridgeable when the earlier value was incremented.
