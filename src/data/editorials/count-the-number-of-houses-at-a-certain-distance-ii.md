Same city as the previous problem, but now `n` is up to $10^5$, so enumerating pairs is too slow and the answer has to be built in linear time. The graph is a path with one extra street: a cycle on houses `x..y` with two tails hanging off it. From a start, distances spread at speed one in both directions, and the histogram changes only at a few breakpoints - exactly what a difference array captures.

## The key observation

Fix a start `i`. Walking away from it, the number of houses at distance `t` is normally 2, one on each side, until a front is stopped. A front stops at an end of the line (house `0` or `n-1`), and on the cycle the two fronts eventually meet after going halfway around. Reaching `x` or `y` also opens the second way around the cycle. So the distance profile of `i` is "2 everywhere" plus a constant number of suffix corrections: `+1` from some distance on, `-1` from another distance on.

## Approach

Use a difference array `diff` over distances. For each `i`, add the events below; a final prefix sum turns `diff[t]` into the number of ordered pairs at distance `t+1`. Take `x <= y`, let `c = y - x + 1` be the cycle length and `A = max(x-i, 0) + max(i-y, 0)` the distance from `i` to the cycle.

```text
for i = 0 to n-1:
    diff[0] += 2
    diff[min(|i-x|, |i-y|+1)] += 1
    diff[min(|i-y|, |i-x|+1)] += 1
    diff[min(i, |i-y|+1+x)] -= 1
    diff[min(n-1-i, |i-x|+1+n-1-y)] -= 1
    diff[A + (c-1)//2] -= 1
    diff[A + c//2] -= 1
prefix-sum diff
return diff
```

The `+2` starts the two fronts at `i`; the two `+1`s appear when a front reaches `x` or `y` and the cycle opens a second direction; the next two `-1`s kill a front at the ends of the line; the last two `-1`s are where the two fronts meet on the cycle.

Correctness: for a fixed `i` the prefix sum of its events is exactly the number of houses at each distance from `i`, because every shortest path stays on the line or enters the cycle at `x` or `y`, and each front contributes 1 to every distance until the event that stops it. Summing over all starts counts every ordered pair once, at its true shortest distance, so the prefix sum at index `t-1` is the required count for `k = t`.

## Complexity

- **Time:** $O(n)$ - seven updates per start.
- **Space:** $O(n)$ for the difference array.

## Edge cases

- `x == y`: cycle length 1, and both meeting events land at the same distance.
- `x > y`: swap them first.
- `x` and `y` adjacent: cycle length 2.
- Counts reach $n(n-1) \approx 10^{10}$, so the array needs 64-bit values and `diff` entries can be negative.
- Starts near an end have one front stopping almost immediately.
