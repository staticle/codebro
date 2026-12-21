Count walks of exactly $k$ moves from `source` to `dest` on an $n \times m$ grid, where a move goes to any other cell in the same row or the same column. The grid itself can have $10^{18}$ cells ($n, m \le 10^9$), so individual cells can never be enumerated; only $k \le 10^5$ moves fit in the budget. What saves the problem is symmetry: every cell either is the destination, shares its row, shares its column, or shares neither, and all cells in one class behave identically.

## The key observation

Classify cells relative to `dest`:

- $0$: at `dest`
- $1$: same column, different row ($n-1$ cells)
- $2$: same row, different column ($m-1$ cells)
- $3$: different row and different column

Let $f[s]$ be the number of walks of exactly $t$ moves from one fixed cell of class $s$ to `dest`. By symmetry this is the same for every cell of the class. At $t = 0$, $f = [1,0,0,0]$. To extend by one move, count where a single move can land from a class-$s$ cell, grouped by class, and multiply by the corresponding $f$.

## Approach

From `dest`, a move lands on one of the $n-1$ class-1 cells or $m-1$ class-2 cells. From a class-1 cell (same column as `dest`), a move reaches `dest` (class 0), the other $n-2$ cells of that column (class 1), or the $m-1$ cells of its row (class 3). From class 2 the roles of rows and columns swap. From class 3, its row contains one class-1 cell and $m-2$ class-3 cells, and its column contains one class-2 cell and $n-2$ class-3 cells. Iterating $k$ times and reading off the class of `source` gives the answer.

```text
f = [1, 0, 0, 0]
repeat k times:
    g[0] = (n-1)*f[1] + (m-1)*f[2]
    g[1] = f[0] + (n-2)*f[1] + (m-1)*f[3]
    g[2] = f[0] + (m-2)*f[2] + (n-1)*f[3]
    g[3] = f[1] + f[2] + (n-2)*f[3] + (m-2)*f[3]
    f = g
if source[0] == dest[0]:
    return f[0] if source[1] == dest[1] else f[2]
return f[1] if source[1] == dest[1] else f[3]
```

The induction invariant is: after $t$ rounds, $f[s]$ equals the number of length-$t$ walks from any fixed class-$s$ cell to `dest`. The base case is the empty walk from `dest`. In the step, the first move from a class-$s$ cell is partitioned by the class of its landing cell, and the counts above are exact because a row has $m$ cells and a column $n$. Since the number of walks only depends on the class, the recurrence is complete, and `source`'s class selects the right entry.

## Complexity

- **Time:** `O(k)` - a constant number of operations per move, independent of the grid size.
- **Space:** `O(1)` - four counters.

## Edge cases

- `n = 2` or `m = 2`: the $n-2$ or $m-2$ term is zero, which is correct - the column has no third cell.
- `source == dest`: a walk of exactly $k$ moves can still return, and $f[0]$ counts those; with $k \ge 1$ it is not 1.
- `k = 1`: only cells sharing a row or column with `dest` are reachable, and the recurrence gives $f = [0, 1, 1, 0]$ from the start.
- All values are taken modulo $10^9+7$; the counts grow exponentially in $k$.
- The coordinates are 1-indexed, but only equality of row and column indices matters, so the indexing convention never enters the arithmetic.
