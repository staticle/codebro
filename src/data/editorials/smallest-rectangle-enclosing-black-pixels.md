A binary image contains one connected black region, and you are given one black pixel `(x, y)`. Return the area of the smallest axis-aligned rectangle covering all black pixels, in better than `O(mn)` time. The naive trap is a flood fill from `(x, y)` - correct but `O(mn)`, exactly what the requirement forbids. The useful structure is that the region is connected: its rows and columns of black pixels form contiguous ranges.

## The key observation

Because the black pixels are 4-connected, any path between two black pixels steps one row or column at a time. So if rows `u` and `d` contain black pixels, every row between them does too, and similarly for columns. Row occupancy is therefore a contiguous interval `[u, d]` containing row `x`, and column occupancy is an interval `[l, r]` containing column `y`. Finding the four boundaries becomes four binary searches for the first or last occupied row or column.

## Approach

For the top boundary, binary search rows in `[0, x]` for the first row containing a `1`. The predicate is monotone on that range (empty above `u`, occupied from `u` through `x`), so the standard lower-bound search applies: if the midpoint row is occupied, move `right` down; otherwise move `left` up. The bottom boundary searches `[x, m-1]` for the last occupied row, using the mirrored update `left = mid` when occupied. Columns repeat the same two searches on `[0, y]` and `[y, n-1]`, checking whether a column contains a `1`. The answer is `(d - u + 1) * (r - l + 1)`.

```text
u = first occupied row in [0, x]
d = last occupied row in [x, m-1]
l = first occupied col in [0, y]
r = last occupied col in [y, n-1]
return (d - u + 1) * (r - l + 1)
```

Each binary search maintains the invariant that the boundary lies inside `[left, right]`; the occupied test decides which half cannot contain it, so the range shrinks to the exact boundary. The area formula is the number of rows times the number of columns spanned, which covers every black pixel and is tight because each of the four sides touches a black pixel.

## Complexity

- **Time:** `O(n log m + m log n)` - each row test scans up to `n` cells and each column test up to `m`, with logarithmic search depth in each direction.
- **Space:** `O(1)` - only the boundary indices.

## Edge cases

- A single black pixel: all four searches return `x`/`y` and the area is 1.
- One row or one column of black pixels: the rectangle degenerates to a line, with area equal to its length.
- The entire image black: boundaries are the image edges.
- `(x, y)` at an edge or corner: the search ranges shrink accordingly but the same invariant holds.
- Rows with black pixels only far to the right: the scan-until-first-black test still classifies the row correctly.
