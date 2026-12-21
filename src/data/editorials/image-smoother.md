For every cell of an `m x n` grayscale image, replace it with the floor of the average of the 3x3 neighborhood centered on it, counting only cells that exist. The grid is at most 200 x 200, so even the direct nine-neighbor scan is a few hundred thousand additions - no prefix sums or sliding windows are needed, and boundary handling is where naive code breaks. The traps: always dividing by 9 (wrong at borders, where the divisor is 4 or 6), clamping coordinates instead of skipping them (which double-counts edge cells), and averaging into the same matrix that is being read.

## Approach

- Allocate `ans` with the same shape.
- For each `(i, j)`, iterate `di, dj` over `{-1, 0, 1}`.
- Skip `x = i + di`, `y = j + dj` when outside the grid; otherwise add `img[x][y]` to the sum and increment the count.
- `ans[i][j] = sum // count`.

```text
m = rows(img)
n = cols(img)
ans = m x n matrix
for i in 0 .. m-1:
    for j in 0 .. n-1:
        sum = 0
        count = 0
        for di in -1 .. 1:
            for dj in -1 .. 1:
                x = i + di
                y = j + dj
                if 0 <= x < m and 0 <= y < n:
                    sum += img[x][y]
                    count += 1
        ans[i][j] = sum // count
return ans
```

For a fixed cell the loops enumerate all nine offsets exactly once, and the bounds check keeps exactly those that lie in the image - so `sum` is the total of the cell and its existing neighbors, and `count` is how many cells were averaged (nine inside, six on an edge, four at a corner). Since all pixel values are non-negative, `sum // count` is the floor of the exact average, which is the specified rounding. Reading from `img` and writing to a separate `ans` means no cell is ever averaged from an already-smoothed value.

## Complexity

- **Time:** `O(m * n)` - at most nine additions per cell.
- **Space:** `O(m * n)` for the returned matrix, `O(1)` beyond the output.

## Edge cases

- `1 x 1`: only the cell itself, so the answer equals the input.
- Single row or single column: the divisor is 3 in the interior and 2 at the ends.
- Corners: four cells averaged.
- Non-square images: `m != n` is handled by separate bounds.
- Values up to 255: the maximum sum is `9 * 255`, which fits easily in a 32-bit integer.
