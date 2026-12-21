Given a grid of positive integers, find the three largest distinct sums over the borders of rhombi - squares rotated 45 degrees with corners at cell centers - including the degenerate rhombus of area 0, a single cell. With at most $50 \times 50$ cells, enumerating every rhombus is affordable; the work is in computing each border sum efficiently and in keeping only the values that can still matter.

## The key observation

A rhombus is determined by its center $(i, j)$ and radius $k$: its vertices are $(i-k, j)$, $(i, j+k)$, $(i+k, j)$, $(i, j-k)$, and its border is four 45-degree diagonal segments joining them. Prefix sums along both diagonal directions make any such segment a difference of two table entries.

## Approach

Build `s1`, where `s1[i][j]` is the sum along the down-right diagonal ending just before cell `(i-1, j-1)`, and `s2` for the up-right diagonal, both 1-indexed with an empty border of zeros. For each center and each radius `k` up to `limit = min(i-1, m-i, j-1, n-j)`, read the four segments as `a = s1[i+k][j] - s1[i][j-k]`, `b = s1[i][j+k] - s1[i-k][j]`, `c = s2[i][j-k] - s2[i-k][j]` and `d = s2[i+k][j] - s2[i][j+k]`. Together they cover the border, but they count the bottom vertex twice and the top vertex zero times, so the border sum is `a + b + c + d - grid[i+k-1][j-1] + grid[i-k-1][j-1]`. Insert the center cell for `k = 0`, and after each center trim the set to its three largest values.

```text
build s1 (down-right prefixes) and s2 (up-right prefixes), 1-indexed with padding
S = empty set
for i in 1..m:
    for j in 1..n:
        limit = min(i-1, m-i, j-1, n-j)
        S.add(grid[i-1][j-1])
        for k in 1..limit:
            a = s1[i+k][j] - s1[i][j-k]
            b = s1[i][j+k] - s1[i-k][j]
            c = s2[i][j-k] - s2[i-k][j]
            d = s2[i+k][j] - s2[i][j+k]
            S.add(a + b + c + d - grid[i+k-1][j-1] + grid[i-k-1][j-1])
        if |S| > 3:
            keep only the 3 largest elements
return the remaining values in descending order
```

Each difference of prefix entries is exactly the set of cells on one diagonal between two vertices, so the four segments together touch every border cell; the multiplicity is one everywhere except the bottom vertex (twice) and the top vertex (zero), and the correction makes it exactly one. Every rhombus has a unique center and radius, so all of them are enumerated. Trimming is safe because only the three largest *distinct* values are ever returned: discarding a smaller value cannot affect future comparisons, since values are never modified after insertion.

## Complexity

- **Time:** $O(mn)$ to build the prefix tables plus $O(mn \min(m,n))$ to enumerate centers and radii, each rhombus in constant time.
- **Space:** $O(mn)$ for the two prefix tables, plus $O(1)$ for the trimmed set.

## Edge cases

- A $1 \times 1$ grid: only the area-0 rhombus, returns `[grid[0][0]]`.
- A single row or column: only radius 0 fits.
- Repeated sums: the set collapses duplicates, so fewer than three values may be returned.
- Every cell is an area-0 rhombus, so the answer is never empty.
- Trimming after every center keeps the set at most 4 elements before trimming.
