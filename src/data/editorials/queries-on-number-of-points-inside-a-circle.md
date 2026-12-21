For each query circle `(x, y, r)`, count how many of the given points lie inside it, border included. With at most 500 points and 500 queries, the direct double loop does at most 250,000 distance checks - trivial. The naive trap is not the loop count but the distance test: computing `sqrt((px-x)^2 + (py-y)^2)` and comparing to `r` invites floating-point error exactly at the boundary, where a point on the circle must count as inside but a rounded square root may land just above `r`. The fix is to compare squared distances, which keeps everything in exact integers.

## The key observation

For non-negative values, `d <= r` holds exactly when `d^2 <= r^2`. So a point is inside the closed disk iff

$$(px - x)^2 + (py - y)^2 \le r^2$$

No square root is ever needed, and the inequality direction encodes "border counts as inside". Since every point is checked independently, one pass over the points per query settles that query.

## Approach

1. Create an empty answer list.
2. For each query `(x, y, r)`:
3. Set `count = 0` and compute `r2 = r * r`.
4. For each point `(px, py)`, compute `dx = px - x`, `dy = py - y`, and increment `count` when `dx*dx + dy*dy <= r2`.
5. Append `count` to the answer.

```text
answer = []
for (x, y, r) in queries:
    count = 0
    r2 = r * r
    for (px, py) in points:
        dx = px - x
        dy = py - y
        if dx*dx + dy*dy <= r2:
            count += 1
    answer.append(count)
return answer
```

Each point contributes to a query's count exactly when the squared-distance test passes, which by the observation above is exactly when it lies in the closed disk. Queries are independent, so filling one entry per query yields the required array. Duplicate coordinates need no special handling: points with the same coordinates are separate entries and are counted separately, as the problem requires. The integer arithmetic is exact, so boundary points are classified correctly.

## Complexity

- **Time:** `O(P * Q)` - every query scans every point, with `P <= 500` points and `Q <= 500` queries.
- **Space:** `O(1)` beyond the `O(Q)` output array.

The follow-up asks for better than `O(P)` per query. With coordinates bounded by 500, one route is a 2D prefix sum over the coordinate grid: for each query, walk the `O(r)` x-strips of the disk and count each strip's y-interval in constant time. That trades `O(500^2)` preprocessing and more code for fewer operations per query; the reference deliberately keeps the direct check, which is already fast enough at these sizes.

## Edge cases

- A point exactly on the border: `dx*dx + dy*dy == r2`, counted because the test is `<=`.
- The point at the circle's center: distance zero, always counted.
- Duplicate points: each copy is counted.
- Negative `dx` or `dy`: squaring removes the sign.
- Points far outside: their squared distance exceeds `r2` and they are skipped.
- Large coordinates (up to 500): squared sums stay small, so no overflow in any usual integer type.
