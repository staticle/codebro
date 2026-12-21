You are given points in the plane and want the widest vertical strip - infinite height, fixed width - that contains no point strictly inside it. Points on the boundary are allowed, so the strip is bounded by vertical lines through point $x$-coordinates. The $y$-coordinates are irrelevant; the naive traps are treating this as a geometric area problem or considering pairs that are not adjacent.

## The key observation

A widest empty strip can always be widened until each boundary touches a point, so only $x$-coordinates matter. Sorting the points by $x$ puts equal $x$ values together; the gap between two consecutive sorted $x$ values contains no point strictly between them, and every candidate strip is exactly such a gap.

## Approach

1. Sort `points` (the reference sorts the pairs, which orders by $x$ and then $y$; only $x$ matters).
2. Scan consecutive entries and take the maximum of `points[i+1][0] - points[i][0]`.
3. Return that maximum; duplicate $x$ values contribute a gap of $0$ and never win.

```text
sort points
ans = 0
for i in 1 .. len(points)-1:
    ans = max(ans, points[i][0] - points[i-1][0])
return ans
```

Every pair of consecutive sorted points defines an empty strip of exactly their $x$ difference, so the scan's maximum is achievable. Conversely, any empty strip with boundaries at $x=a$ and $x=b$ contains no point with $x$ strictly between them, so $a$ and $b$ are consecutive among the sorted distinct $x$-coordinates (or the strip can be shrunk to such a pair without losing width), and its width appears in the scan. The maximum over consecutive gaps is therefore the widest possible strip.

## Complexity

- **Time:** $O(n \log n)$ for sorting, then $O(n)$ for the scan.
- **Space:** $O(1)$ beyond the sort, which the reference performs in place.

## Edge cases

- Two points: the single gap is the answer.
- All points share one $x$: every gap is $0$.
- Duplicate $x$ values: they produce zero gaps and are harmless.
- Coordinates up to $10^9$: differences fit in a 32-bit signed integer, so the answer is at most $10^9$.
- Many points with the same $x$ but different $y$: still a single $x$, no width.
