Each rectangle has its bottom-left corner at `(0, 0)` and top-right at `(l, h)`, so a point `(x, y)` is contained exactly when `l >= x` and `h >= y` - edges included. With up to `5 * 10^4` rectangles and points, checking every pair is `2.5 * 10^9` operations, too slow. The asymmetry in the constraints is the way out: heights and point `y` values are at most 100, while lengths and `x` reach `10^9`. Bucket the rectangles by height, sort each bucket's lengths, and binary search every height at least `y` for each point.

## Approach

1. Create 101 buckets, one per possible height; put each rectangle's length into bucket `h`.
2. Sort every bucket.
3. For a point `(x, y)`, sum over heights `h >= y`: the number of lengths in bucket `h` that are at least `x`, i.e. `size - lower_bound(bucket, x)`.

```text
d = 101 empty lists
for (l, h) in rectangles:
    d[h].append(l)
for each bucket: sort it

ans = []
for (x, y) in points:
    cnt = 0
    for h in y..100:
        xs = d[h]
        cnt += len(xs) - lower_bound(xs, x)
    ans.append(cnt)
return ans
```

For a fixed point, every rectangle with height at least `y` belongs to exactly one bucket `h >= y`, and the sorted bucket lets a binary search count precisely those with length at least `x`; rectangles with height below `y` cannot contain the point, so they are skipped. The sum therefore counts each containing rectangle exactly once and nothing else. Both comparisons are non-strict, matching the edge-inclusive definition. Points are independent, so the answers can be produced one at a time.

## Complexity

- **Time:** `O(R log R + P * 100 * log R)` - sorting the buckets, then at most 101 binary searches per point; with these limits about `5 * 10^6` steps.
- **Space:** `O(R + P)` for the buckets and the output.

## Edge cases

- `y` greater than every height: the inner loop is empty and the answer is 0.
- A point exactly on a rectangle's top or right edge: still counted, since both checks are `>=`.
- All rectangles with the same height: one bucket, one binary search per point.
- Points outside all rectangles: 0.
- A rectangle with `l` or `h` equal to the point's coordinate: counted.
- Points can share coordinates with each other's x or y values; only the per-point comparison matters.
