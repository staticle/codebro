We are given `n` points and must count ordered pairs `(A, B)` where `A` is the upper-left corner and `B` the lower-right corner of an axis-aligned rectangle that contains no other point, border included. With `n <= 50` and coordinates at most 50, even cubic enumeration passes, so the real trap is not speed but orientation: `A` must have `x_A <= x_B` and `y_A >= y_B`, ties are allowed (the fence may be a line), and a point exactly on the border invalidates the pair. Counting unordered pairs, or forgetting the border, gives wrong answers.

## The key observation

Sort the points by x ascending, breaking ties by y descending. Then for any `i < j`, point `i` is a legal upper-left corner for `j`: `x_i <= x_j`, and when the x coordinates are equal the descending y order guarantees `y_i > y_j`. What remains is deciding whether a point between them lies in the rectangle - and that is a one-dimensional question about y values.

## Approach

Walk `i` over the sorted points and scan `j > i`. Points before `i` cannot be inside the rectangle: their x is smaller, or their x is equal with a larger y. Points after `j` cannot be inside either: larger x, or equal x with a smaller y. So only the y values strictly between `i` and `j` matter. Keep `max_y`, the largest y seen so far that is at most `y_i` (a point above the rectangle is not a blocker). Candidate `j` is valid exactly when `max_y < y_j <= y_i`; when it is, count it and raise `max_y` to `y_j`.

```text
sort points by (x asc, y desc)
ans = 0
for i in 0 .. n-1:
    y1 = points[i].y
    max_y = -infinity
    for j in i+1 .. n-1:
        y2 = points[j].y
        if max_y < y2 <= y1:
            max_y = y2
            ans += 1
return ans
```

Invariant: just before examining `j`, `max_y` is the maximum y among points `p` with `i < p < j` and `y_p <= y_i`. A point `p` blocks the pair `(i, j)` iff it lies in the closed rectangle, i.e. `y_j <= y_p <= y_i` (its x is automatically in range). That happens iff `max_y >= y_j`, so `max_y < y_j` is exactly emptiness, while `y_j <= y_i` enforces the lower-right corner. Each valid placement is counted once, at its upper-left point, because the reverse pair would need both inequalities to hold in opposite directions.

## Complexity

- **Time:** `O(n^2)` after the `O(n log n)` sort.
- **Space:** `O(1)` beyond the input.

## Edge cases

- Several points with the same x: the descending-y tie break puts the top one first, so vertical line fences are counted correctly.
- Same y: a horizontal line fence is valid only if no point lies on the segment between them.
- A point exactly on the border rejects the pair - the closed bounds `max_y < y2 <= y1` handle it.
- Two points only: the single pair counts iff it is oriented upper-left to lower-right.
- All points on an increasing diagonal: zero pairs, since every pair is oriented the wrong way.
