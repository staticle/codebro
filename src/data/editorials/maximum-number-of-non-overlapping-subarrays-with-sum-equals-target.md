We need as many non-overlapping non-empty subarrays with sum `target` as possible. The array has up to `10^5` elements and may contain negatives, so sliding windows are out and a DP over all pairs is `O(n^2)`. The naive trap is collecting every target-sum subarray and counting them - they can overlap heavily - or assuming positive values make a window shrinkable.

## The key observation

This is interval scheduling: among all subarrays summing to `target`, we want a maximum set of disjoint ones, and the classic greedy - repeatedly take the interval that ends earliest - is optimal. So scan from the current start, and the moment a prefix-sum difference hits `target`, count the subarray and restart just after its end.

## Approach

- From the current index, keep a running sum `s` and a set `vis` of prefix sums seen since the segment start, initialized with `0`.
- Extend one element at a time: add `nums[i]` to `s`.
- If `s - target` is in `vis`, some subarray ending at `i` sums to `target`: increment the count, stop this segment, and resume after `i`.
- Otherwise record `s` and continue.
- Return the count.

```text
ans = 0
i = 0
while i < n:
    s = 0
    vis = {0}
    while i < n:
        s += nums[i]
        if s - target in vis:
            ans += 1
            break
        i += 1
        vis.add(s)
    i += 1
return ans
```

Within a segment `vis` holds all prefix sums before the current position, so `s - target in vis` means the elements after that prefix sum up to `target` - a real, non-empty subarray ending at `i`. The first hit ends the earliest possible interval from this start. Greedy earliest-finish is optimal: if an optimal solution's first interval ends at `b >= i`, replacing it with the one ending at `i` keeps the solution valid and leaves at least as much suffix, so no solution has more intervals. Restarting after `i` is safe for the same reason.

## Complexity

- **Time:** `O(n)` - every index is consumed once by the shared pointer.
- **Space:** `O(n)` - the prefix-sum set in the worst case (one long segment).

## Edge cases

- No subarray sums to `target`: 0.
- Negative values: prefix sums can repeat, but a set handles that; restarting keeps sums local to a segment.
- `target = 0`: a zero element counts, and since `vis` starts with 0 only non-empty subarrays are found.
- Overlapping candidates, e.g. two `[5, 1]` runs with `target = 6`: the greedy takes the first, then the second.
- `target` larger than the total array sum: 0.
