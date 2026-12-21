Given `n` points on the plane, return the largest number of points that lie on one straight line. With `n <= 300` and coordinates as large as $10^4$ in absolute value, the answer is the maximum, over every pair of points, of how many input points are collinear with that pair.

The naive trap is representing a slope as a floating-point number. `(y2 - y1) / (x2 - x1)` divides by zero on vertical lines and rounds on large coordinates, so two genuinely different slopes can compare equal. The reference solution avoids division completely.

## Approach

Three points are collinear exactly when the cross product of two difference vectors is zero:

```text
(y2 - y1) * (x3 - x1) - (y3 - y1) * (x2 - x1) == 0
```

Both products are integers, so the test is exact for every pair, including vertical lines. The reference solution enumerates every pair `i < j` as the two points that pin a candidate line, then scans only `k > j` and counts how many later points satisfy the test. The count starts at 2 for the pair itself, and the running answer starts at 1 so a single point needs no special case.

```text
best = 1
for i from 0 to n - 1:
    for j from i + 1 to n - 1:
        count = 2
        for k from j + 1 to n - 1:
            if (y[j] - y[i]) * (x[k] - x[i]) == (y[k] - y[i]) * (x[j] - x[i]):
                count += 1
        best = max(best, count)
return best
```

Take a line containing `m` points and order them by index. When the loops reach its first two indices, every other point on the line has a larger index and is counted, so that pair produces `count = m`. Conversely, every point counted for a pair lies on one line, so no pair can exceed the largest line. Hence `best` ends exactly at the answer.

## Complexity

- **Time:** `O(n^3)` - about `n^3 / 6` triples are tested; with `n = 300` that is about 4.5 million constant-time integer checks.
- **Space:** `O(1)` - only the counters and the input are stored.

## Edge cases

- One point: both loops are empty, returns `1`.
- Two points: the single pair counts `2`.
- Vertical or horizontal lines: the cross product handles them; no division.
- Very large coordinates: the products fit comfortably in 64-bit integers.
- All points collinear: every pair counts all later points, returns `n`.
