Choose a non-empty set of non-overlapping half-open meetings. Earnings are the selected revenues plus, for each consecutive pair in start order, the idle time between the earlier end and the later start; there is no idle credit before the first start or after the last end. With `n` up to `10^5`, subset enumeration is out, and even the natural interval DP over all previous meetings is `O(n^2)`. Greedy choices fail too: a low-revenue meeting may be worth taking to bridge two gaps.

## The key observation

Sort meetings by end time and consider a chain ending at meeting `j`. Appending a compatible meeting `i` (`start_i >= end_j`) adds `revenue_i + (start_i - end_j)`. Written as `(revenue_i + start_i) - end_j`, the only thing the previous chain contributes is `value_j - end_j`. So for each prefix of the sorted order we only need the maximum of `value - end` over chains ending inside it, called `pre_max`. Since meetings are sorted by end, the meetings compatible with `start_i` form a prefix, found by binary search.

## Approach

Sort by end. For each meeting `i` in order, compute `val = revenue_i + start_i + pre_max[j]`, where `j` is the number of earlier meetings with `end <= start_i` (binary search), falling back to `val = revenue_i` when `j == 0`. Update `ans = max(ans, val)`, then `pre_max[i+1] = max(pre_max[i], val - end_i)` so later meetings can chain onto this one. `pre_max` starts at negative infinity and `ans` at 0; revenues are positive, so the non-empty requirement is satisfied by the best single meeting.

```text
sort meetings by end
pre_max[0] = -infinity
ans = 0
for i, (start, end, revenue) in enumerate(meetings):
    val = revenue
    j = number of meetings among 0..i-1 with end <= start
    if j > 0:
        val = max(val, revenue + start + pre_max[j])
    ans = max(ans, val)
    pre_max[i+1] = max(pre_max[i], val - end)
return ans
```

Invariant: after processing `i`, for every `t <= i + 1`, `pre_max[t]` is the maximum of `value(chain) - end(last)` over chains whose last meeting is among the first `t` sorted meetings. Appending `i` to an optimal chain ending in the compatible prefix gives `value = revenue_i + start_i - end_j + value_j`, maximized by `pre_max[j]`; no chain can end at a meeting with `end > start_i`, since that meeting would overlap `i`. Conversely every chain ending at `i` is either just `i` or has such a predecessor, so `val` is exactly the best chain ending at `i`, and the maximum over all `i` covers every non-empty selection.

## Complexity

- **Time:** `O(n log n)` - one sort plus one binary search per meeting.
- **Space:** `O(n)` for the `pre_max` table.

## Edge cases

- One meeting: the answer is its revenue.
- All meetings overlapping: the best single revenue.
- Touching meetings (`end == start`): compatible with an idle gap of 0, so both can be selected.
- A short high-revenue meeting versus two long ones plus gaps: the DP compares them; greedy would not.
- Large coordinates and revenues: use 64-bit arithmetic, since a chain can add many gaps.
- Idle time is counted only between selected meetings, never before the first or after the last: the chain value starts at the first revenue and the final end is not added back.
- Ties in end time: order does not matter, because compatibility is decided by `end <= start` over a prefix.
