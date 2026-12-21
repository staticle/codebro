Each car covers every integer point of its inclusive interval, and a point covered by several cars must be counted once. The naive trap is adding up the interval lengths - overlapping cars would be counted twice - or testing every car for every point. Coordinates are bounded by 100, which makes a difference array over the number line both exact and tiny.

## The key observation

The union of intervals is exactly the set of coordinates whose coverage is positive. Adding `+1` at `start` and `-1` at `end + 1` for every car and then taking a running sum gives the coverage of each coordinate, because each interval contributes 1 exactly between its endpoints.

## Approach

Allocate `d` of size 102 (coordinates run up to 100, and `end + 1` can be 101). For each car `[start, end]` do `d[start] += 1` and `d[end + 1] -= 1`. Sweep left to right accumulating `s`, and count every position where `s > 0`.

```text
d = array of 102 zeros
for (start, end) in nums:
    d[start] += 1
    d[end + 1] -= 1
ans = 0, s = 0
for x in d:
    s += x
    if s > 0: ans += 1
return ans
```

After processing index `x`, the running sum equals the number of intervals containing `x` - an interval contributes 1 from its start until just before `end + 1`, where the negative entry cancels it. Counting positions with a positive sum therefore counts exactly the points covered by at least one car, each once regardless of how many cars overlap there.

## Complexity

- **Time:** `O(n + C)` where `C = 101` is the coordinate bound.
- **Space:** `O(C)` for the difference array.

## Edge cases

- Overlapping intervals: still counted once, since coverage is `> 0`.
- Touching intervals such as `[1,3]` and `[3,5]`: point 3 is covered once.
- A single-point car `[5,5]`: `d[5] += 1`, `d[6] -= 1`, so only 5 is counted.
- Disjoint intervals: the count is the sum of the lengths.
- The sentinel `end + 1 = 101` fits because the array has 102 slots; coordinates start at 1, so index 0 is never covered.
