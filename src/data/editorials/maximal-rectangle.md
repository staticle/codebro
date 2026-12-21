A binary matrix is given, and we must return the area of the largest axis-aligned rectangle containing only `1`s. The naive move - enumerate every pair of rows and every pair of columns, checking each candidate with prefix sums - is $O(rows^2 \cdot cols^2)$ and, at 200 by 200, far too slow. A rectangle is all ones exactly when every column in its horizontal span stays filled over its full vertical span, so process one row at a time.

## The key observation

Fix a row as the bottom edge. For each column `j`, let `heights[j]` be the number of consecutive `1`s ending at this row in that column. Any all-ones rectangle with this bottom edge spanning columns `[l, r]` has height at most `min(heights[l..r])`, and the tallest such rectangle has exactly that height, with area `(r - l + 1) * min`. So the best rectangle ending at this row is precisely the largest rectangle in the histogram `heights`. Every rectangle has some bottom row, so the maximum over rows covers every candidate.

## Approach

Maintain `heights`: add one for a `'1'`, reset to zero for a `'0'`, then solve the histogram problem for that row.

For the histogram, a bar `i` of height `h` is the limiting bar for every interval whose minimum is `h`; the widest such interval extends from the nearest bar strictly smaller than `h` on the left (`left[i]`) to the nearest strictly smaller bar on the right (`right[i]`). Its area is `h * (right[i] - left[i] - 1)`. Both boundaries come from a monotonic stack: scanning left to right, pop while the top height is `>= h`, then the remaining top is `left[i]`; scan right to left symmetrically. Defaults are `-1` and `n`.

```text
heights = [0] * cols
answer = 0
for row in matrix:
    for j in 0..cols-1:
        heights[j] = heights[j] + 1 if row[j] == '1' else 0
    answer = max(answer, largestRectangleArea(heights))

largestRectangleArea(h):
    left[i]  = nearest index < i with h[index] < h[i], else -1
    right[i] = nearest index > i with h[index] < h[i], else n
    return max over i of h[i] * (right[i] - left[i] - 1)
```

The stack invariant is that heights increase from bottom to top. When a new bar of height `h` arrives, every taller bar on the stack has found its right boundary at this position, so popping it is safe; the first bar left that is shorter becomes the new bar's left boundary.

For correctness: an all-ones matrix rectangle with bottom row `r` over columns `[l, r]` gives a histogram interval whose minimum is at least its height, so the histogram maximum is at least its area. Conversely, a histogram rectangle of height `h` over an interval exists only where every column has `h` consecutive ones ending at row `r`, which is an all-ones matrix rectangle. The two maxima therefore agree.

## Complexity

- **Time:** $O(rows \cdot cols)$ - each row updates every column once, and the two histogram passes push and pop each index at most once.
- **Space:** $O(cols)$ for the heights, the stack, and the left/right arrays.

## Edge cases

- A matrix of only zeros: every height is zero and the answer stays zero.
- A single cell: `[["0"]]` returns 0, `[["1"]]` returns 1.
- All ones: heights grow by one per row and the answer is the whole matrix.
- Equal heights: the `>=` pop keeps boundaries strict, and the defaults still produce the full width.
- A column dropping to zero: its bar is popped and no later interval can include it.
