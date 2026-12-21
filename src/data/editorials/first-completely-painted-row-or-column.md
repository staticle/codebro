`arr` is a permutation of all values in an `m x n` matrix `mat`, and cells are painted in `arr` order. Return the first index at which some row or column of `mat` is fully painted. The product `m * n` reaches `10^5`, so re-scanning the matrix after every paint is `O((mn)^2)` - far too slow - and even checking only the touched row and column by scanning costs `O(mn * (m+n))`. The right move is to keep counts.

## The key observation

Painting one cell can only complete its own row or its own column. So after painting `(i, j)`, it is enough to check whether row `i` now has `n` painted cells or column `j` has `m`. A row counter and a column counter per line turn that check into an increment and two comparisons.

## Approach

First invert the matrix: `pos[value] = (i, j)`. Then walk `arr` in order, increment `row[i]` and `col[j]`, and return `k` as soon as `row[i] == n` or `col[j] == m`. The answer is guaranteed to exist because every cell is painted eventually.

```text
m, n = dimensions of mat
pos = {}
for i, j: pos[mat[i][j]] = (i, j)
row = [0] * m, col = [0] * n
for k, v in enumerate(arr):
    i, j = pos[v]
    row[i] += 1
    col[j] += 1
    if row[i] == n or col[j] == m:
        return k
```

Values are unique in both arrays, so each cell is painted exactly once and the counters are exact: `row[i]` equals the number of painted cells in row `i`, and `col[j]` likewise. Row `i` is completely painted exactly when `row[i] == n`, and since counters only grow, the first `k` at which this holds for any line is the smallest index by definition. Checking immediately after each paint cannot miss an earlier completion, because no other line changed.

## Complexity

- **Time:** `O(m n)` - one pass to build `pos`, one over `arr`.
- **Space:** `O(m n)` for `pos`, plus `O(m + n)` for the counters.

## Edge cases

- `1 x 1` matrix: the first paint completes both, answer `0`.
- A single row: a column completes as soon as its only cell is painted, which may beat the row.
- A single column: symmetric.
- `m` or `n` up to `10^5` with the other `1`: counters are per line, so nothing blows up.
- Row and column completing at the same index: either check returns the same `k`.
