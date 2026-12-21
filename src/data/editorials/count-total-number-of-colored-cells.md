Starting from one blue cell, every minute colors all uncolored cells adjacent to a blue one. After `n` minutes, return how many cells are colored. `n` can be $10^5$, so the colored region has up to $2 \cdot 10^{10}$ cells: simulating the grid cell by cell is both too slow and too memory-hungry, and the answer overflows 32-bit integers.

## The key observation

By induction, after $k$ minutes the colored cells are exactly those within Manhattan distance $k-1$ of the original cell - a diamond. Each minute adds precisely the next diamond layer, the cells at distance $k-1$. A layer at distance $r \ge 1$ has $4r$ cells, the perimeter of the diamond with $r$ cells on each of its four sides. Summing the layers gives

$$C(n) = 1 + \sum_{r=1}^{n-1} 4r = 1 + 2n(n-1).$$

## Approach

Return the closed form `2 * n * (n - 1) + 1` directly, computed in 64-bit arithmetic (the C++ and Java references use `long long`/`long`, Python integers are arbitrary precision).

```text
return 2 * n * (n - 1) + 1
```

The induction behind the formula: at minute 1 the colored set is the single cell, the diamond of radius 0. If after minute $k$ it is the radius $k-1$ diamond, then a cell becomes colored at minute $k+1$ exactly when it is uncolored and adjacent to the diamond - these are precisely the cells at Manhattan distance $k$, since every such cell has a neighbor at distance $k-1$ and nothing farther is adjacent. The layer count $4r$ comes from walking the boundary: one cell at the tip, then $r$ cells per side. Summing the arithmetic series gives $1 + 4 \cdot (n-1)n/2 = 2n(n-1)+1$.

## Complexity

- **Time:** $O(1)$ - one arithmetic expression.
- **Space:** $O(1)$.

## Edge cases

- `n = 1`: a single cell, formula gives 1.
- `n = 2`: center plus four neighbors, 5.
- `n = 3`: 13.
- Large `n`: $n = 10^5$ gives $19{,}999{,}800{,}001$, which needs 64 bits - in Java the return type is `long`, in C++ `long long`.
- Values stay exact in Python for any `n`.
