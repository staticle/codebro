A binary grid marks friends' homes; choose any meeting point and minimize the sum of Manhattan distances from all friends to it. With up to 200x200 cells, trying every meeting point against every friend is `O((mn)^2)` and unnecessary. The important structure is that Manhattan distance decomposes into independent horizontal and vertical parts, so the two-dimensional problem splits into two one-dimensional ones.

## The key observation

For a set of coordinates $a_1, \dots, a_k$ on a line, the sum $\sum |a_i - x|$ is minimized at any median of the values. Pairs of points on opposite sides contribute a constant amount, $(a_j - a_i)$; only an unpaired middle point remains, and placing $x$ anywhere in the middle interval cancels it. Moving $x$ away from the median can only increase the sum.

Since $|r - r_i| + |c - c_i|$ separates, minimizing over $(r, c)$ is the same as minimizing the row part and the column part independently, at a median row and a median column.

## Approach

Collect the row and column of every cell containing a `1`. The row list is already sorted because the grid is scanned row by row; sort the column list. Take the middle element of each (`k >> 1`, which for even counts is the upper median - as good as any value between the two middle ones) and sum the absolute differences.

```text
rows = [], cols = []
for i, j where grid[i][j] == 1:
    rows.append(i); cols.append(j)
sort(cols)
r = rows[len(rows) >> 1]
c = cols[len(cols) >> 1]
return sum(|x - r| for x in rows) + sum(|y - c| for y in cols)
```

Correctness follows from the median argument: for each dimension, the chosen coordinate minimizes the sum of absolute deviations, and the total Manhattan sum is the sum of the two independent minima, so no other meeting point can do better.

## Complexity

- **Time:** `O(mn + k log k)` - scanning the grid, then sorting `k` friend coordinates (only the columns actually need it); the distance sums are `O(k)`.
- **Space:** `O(k)` for the coordinate lists.

## Edge cases

- Two friends: any point on the segment between them is optimal; the upper median picks one endpoint and returns their distance.
- All friends in one row or column: that dimension contributes zero.
- A single-row or single-column grid: the median argument still applies.
- Repeated rows or columns among friends are common and handled naturally.
