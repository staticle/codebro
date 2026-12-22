The area is an equilateral triangle of side `size`, split into unit triangles: row `i` holds `2i - 1` of them, indexed `[i, j]` with `1 <= j <= 2i - 1`. Every cell starts as sand. A designated cell is green immediately, and a sand cell turns green as soon as at least two green cells share an edge with it, cascading. Return a smallest set of designated cells that greens everything. `size` can be 1000, so the output alone can hold about $size^2/4$ coordinates; the trap is searching over subsets or simulating candidate plans, while the optimum follows a fixed row pattern.

## The key observation

Within a row, cells alternate between the two orientations. A cell has its two horizontal neighbours in the row plus exactly one neighbour in an adjacent row. So a row planted at every odd column has each interior even cell flanked by two planted cells and greens by itself; only the boundary gaps of that row still need a second neighbour from the neighbouring row, and one planted cell there can supply it. Dense rows and sparse rows therefore alternate with a period of four.

## Approach

Start with `[1, 1]` (the top cell, which has no row above it). Walk rows from `size` down to `2`, keeping a phase `k` modulo 4:

- phase 0: plant every odd column - a dense row;
- phase 1: plant only `[i, 2]`, bridging the left boundary;
- phase 2: plant odd columns from 3 on - dense, shifted one cell right;
- phase 3: plant only `[i, 1]`, bridging the right boundary.

```text
ans = [[1, 1]]
k = 0
for i = size down to 2:
    if k == 0: append [i, j] for j = 1, 3, ..., 2i-1
    if k == 1: append [i, 2]
    if k == 2: append [i, j] for j = 3, 5, ..., 2i-1
    if k == 3: append [i, 1]
    k = (k + 1) mod 4
return ans
```

For `size = 2` this returns `[[1,1],[2,1],[2,3]]`; the remaining cell `[2,2]` touches all three and turns green.

Processing bottom-up keeps the invariant: when row `i` is planted, every cell in rows `i..size` is green in the closure, and the planted cells of row `i` sit exactly in the gaps that row `i+1` cannot close from inside itself. A dense row closes all its interior gaps, and the single cell of a sparse row is the extra neighbour the boundary gaps of the dense row next to it need; the four phases repeat that situation with the boundary side alternating. A counting bound shows the pattern has the right density: each non-planted cell needs two earlier green neighbours, an edge can serve at most once, and the triangle has at most $3n^2/2$ edges, so at least $n^2/4$ cells must be planted. Sparse rows carry exactly one bridging cell and dense rows every other cell, the alternating minimum that keeps every gap two-covered.

## Complexity

- **Time:** $O(size^2)$ - the answer itself has $\Theta(size^2)$ coordinates in the worst case.
- **Space:** $O(size^2)$ for the returned plan.

## Edge cases

- `size = 1`: returns `[[1, 1]]`, the only cell.
- `size = 2`: three designated cells green the fourth.
- `size = 3`: five cells, matching the example's minimum.
- Columns are 1-based and never exceed `2i - 1`.
- The judge accepts any optimal plan, so the order and exact placement may differ from the samples.
