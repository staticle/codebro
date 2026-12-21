You are given a **circular** array `nums` and a list of `queries`. For each query index `q`, report the minimum distance from `q` to any other index holding the same value, measured along the circle, or `-1` if the value occurs only once. With `n` up to `10^5` and as many queries, scanning the circle per query is `O(n q)` and hopeless. Two other traps are easy to fall into: using the linear distance `|i - j|` and forgetting the path that wraps through index 0, and only looking at occurrences that are adjacent in the original array, which misses pairs that become close across the boundary.

## The key observation

The circular distance between indices `i` and `j` is `min(|i - j|, n - |i - j|)`. Unroll the array to length `2n` by repeating it. Every copy of a value now appears at least twice, and the two arcs between `i` and `j` both show up as ordinary linear distances between copies - one arc from the first copy of `i`, the other from the copy at `i + n`. So nearest-equal distances in the doubled line, combined across the two copies, give the circular answer.

## Approach

The reference solution does three passes over the doubled array:

- Fill `d` with `2n` and sweep left to right, keeping the last index seen for each value: `d[i] = min(d[i], i - last[x])`.
- Sweep right to left with the next index seen for each value: `d[i] = min(d[i], next[x] - i)`.
- For each original index `i < n`, fold the two copies together: `d[i] = min(d[i], d[i + n])`.
- A query is answered with `d[q]` if it is below `n`, else `-1`.

```text
n = len(nums)
m = 2 * n
d = [m] * m
last = empty map
for i in 0 .. m - 1:
    x = nums[i mod n]
    if x in last:
        d[i] = min(d[i], i - last[x])
    last[x] = i
next = empty map
for i in m - 1 .. 0:
    x = nums[i mod n]
    if x in next:
        d[i] = min(d[i], next[x] - i)
    next[x] = i
for i in 0 .. n - 1:
    d[i] = min(d[i], d[i + n])
answer = []
for q in queries:
    answer.push(-1 if d[q] >= n else d[q])
return answer
```

After the left pass, `last[x]` is the nearest equal element on the left of `i`, so `i - last[x]` is the smallest left distance; the right pass is symmetric. Hence each `d[i]` is the nearest-equal distance in the doubled line. For a value occurring once, the only equal position reachable from either copy is its twin at distance exactly `n`, so `d[q] = n` and the answer is `-1`. With a real partner the circular distance is below `n`, and the fold between the two copies keeps the better arc.

## Complexity

- **Time:** `O(n + q)` - constant work per doubled position and per query.
- **Space:** `O(n)` for `d` and the two maps.

## Edge cases

- `n = 1`: the only equal position is the copy at distance 1, so the query is `-1`.
- All values distinct: every query is `-1`.
- Exactly two equal elements: both queries get the circular distance, which may wrap.
- A value occurring more than twice: only the nearest neighbor on each side matters.
- Repeated query indices: each is answered independently from the precomputed table.
- `[1, 2, 1]`, query 0: the answer is 1 via the wrap, not 2.
