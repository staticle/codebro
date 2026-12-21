A meeting occupies its interval from start to end, and a room is busy for exactly that span; a meeting ending at time `t` frees its room for another meeting starting at `t`. The minimum number of rooms is therefore the largest number of meetings running at the same instant. The naive trap is to simulate rooms one meeting at a time with a heap - correct, but $O(n \log n)$ - when the constraints here allow something simpler: end times are at most $10^6$, so the entire timeline fits in an array.

## Approach

Let `m` be the largest end time. Allocate a difference array `d` of length `m + 1`. For each interval `[l, r]`, add one at `l` and subtract one at `r`. A running prefix sum over `d` then gives the number of meetings in progress at each time `t`: each interval contributes `+1` for every index in `[l, r - 1]` and nothing afterwards. The answer is the maximum prefix sum. The decrement at `r` happens at the same index where another meeting may increment, and because the prefix sums the net change, a room freed at `t` is immediately reusable at `t`.

```text
m = max(end for [start, end] in intervals)
d = array of m + 1 zeros
for [l, r] in intervals:
    d[l] += 1
    d[r] -= 1
ans = 0
active = 0
for v in d:
    active += v
    ans = max(ans, active)
return ans
```

The prefix value at index `t` is exactly the count of intervals with `l <= t < r`, which is the occupancy at time `t`. Its maximum is a lower bound on the rooms needed, since at the busiest instant that many meetings are simultaneously in progress and each needs a distinct room. It is also an upper bound: assigning each meeting, in start order, to any free room never requires more rooms than the peak occupancy. So the maximum equals the minimum.

## Complexity

- **Time:** `O(n + T)` where `T` is the largest end time (at most $10^6$): one pass to build the array and one to scan it.
- **Space:** `O(T)` for the difference array - the price paid for avoiding the heap.

## Edge cases

- One interval: the peak is `1`.
- Meetings that only touch (`[[0, 5], [5, 10]]`): one room; the `-1` and `+1` cancel at time `5`.
- Many meetings with identical starts: the prefix climbs to their count.
- A long idle gap: the array spans it, and the prefix simply drops to zero there.
- The answer is always at least `1`, because intervals are non-empty.
