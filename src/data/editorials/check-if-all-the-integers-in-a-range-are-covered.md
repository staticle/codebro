Given a list of inclusive intervals and a query range `[left, right]`, decide whether every integer in the query range lies in at least one interval. Coordinates are tiny - all values are between 1 and 50 - so even a per-point brute force would pass; the interesting part is getting the boundaries right. The naive traps are treating interval ends as exclusive, or checking only the endpoints of `[left, right]` instead of every integer between them.

## Approach

Sweep the coordinate line with a difference array.

1. Size the array to cover indices 0 through 51 - index `r + 1` must exist even when `r = 50`.
2. For each interval `[l, r]`, add `+1` at `l` and `-1` at `r + 1`.
3. Prefix-sum the array. The running sum at index `i` is the number of intervals covering `i`.
4. If the sum is `0` (or less) at any index inside `[left, right]`, return `false`; otherwise `true`.

```text
isCovered(ranges, left, right):
    diff = array of 52 zeros
    for [l, r] in ranges:
        diff[l] += 1
        diff[r + 1] -= 1
    s = 0
    for i in 0 .. 51:
        s += diff[i]
        if s <= 0 and left <= i <= right:
            return false
    return true
```

An interval contributes `+1` starting exactly at its first coordinate and `-1` immediately after its last, so the prefix sum equals the number of intervals whose inclusive range contains `i`. Coverage is the question of that count being positive, and the query range is exactly the set of indices that must be positive. Overlapping intervals merely make the sum larger, which is still covered.

## Complexity

- **Time:** $O(n + C)$ where $n$ is the number of intervals and $C = 51$ is the coordinate bound.
- **Space:** $O(C)$ for the difference array.

## Edge cases

- Overlapping intervals: a coverage count of 2 is still covered.
- A gap inside the query range, e.g. `[[1,2],[4,5]]` with `left = 2, right = 4`.
- `left == right`: a single point must be covered.
- Intervals ending at 50: the `-1` lands at index 51, which is why the array has 52 entries.
- Query range entirely outside every interval: `false`.
- Duplicate intervals: harmless, the count is just higher.
