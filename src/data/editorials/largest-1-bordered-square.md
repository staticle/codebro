The grid is binary and up to 100x100. We want the largest square subgrid whose four border segments are all 1s, returned as an area (side squared), or 0 if none exists. The trap is reusing the classic maximal-square DP: it finds the largest square *filled* with 1s, a stronger property, and can miss a bigger square that is only bordered. The other trap is testing each candidate border cell by cell, which multiplies the already large search.

## Approach

- Precompute `right[i][j]`: consecutive 1s starting at `(i, j)` going right (0 if the cell is 0).
- Precompute `down[i][j]`: the same going down.
- Fill both from the bottom-right corner: if the cell is 1, take the neighbor's run plus one, or 1 at the edge.
- For `k` from `min(m, n)` down to 1, and every top-left corner `(i, j)` that fits (`i + k <= m`, `j + k <= n`), check `down[i][j] >= k` (left side), `right[i][j] >= k` (top), `right[i+k-1][j] >= k` (bottom), `down[i][j+k-1] >= k` (right side).
- Return `k * k` on the first success, or 0 if no `k` works.

```text
compute right and down by scanning from the bottom-right
for k from min(m, n) down to 1:
    for i in 0 .. m-k:
        for j in 0 .. n-k:
            if down[i][j] >= k and right[i][j] >= k
               and right[i+k-1][j] >= k and down[i][j+k-1] >= k:
                return k * k
return 0
```

The run tables are exact by induction on the scan order. For a fixed corner and side `k`, the four checks cover every border cell exactly: the top row is the first `k` cells of `right[i][j]`, the left column the first `k` of `down[i][j]`, the bottom row the first `k` of `right[i+k-1][j]`, and the right column the first `k` of `down[i][j+k-1]`. Corners are covered twice, which is harmless. So the checks pass exactly when the border is all 1s. Decreasing `k` makes the first hit the largest possible side, and the interior is never inspected - which is precisely why the maximal-square DP does not apply.

## Complexity

- **Time:** `O(mn)` preprocessing plus `O(mn * min(m, n))` worst case for the search.
- **Space:** `O(mn)` for the two run tables.

## Edge cases

- No 1 anywhere: 0.
- A single 1: `k = 1` gives area 1.
- One row or one column: side 1 if any 1 exists.
- All ones: `min(m, n)^2`.
- 1x1 grid: area 1 or 0.
- A square with a non-1 interior still counts when its border is all 1s.
