A matrix diagonal here is a bottom-right line: cells `(i, j)`, `(i+1, j+1)`, ... Two cells share such a diagonal exactly when $i - j$ is equal. The task is to sort each diagonal independently, in place. The naive traps are sorting rows, sorting the whole matrix, or grouping by $i + j$ - which collects anti-diagonals, the lines that run top-right instead of bottom-right.

## Approach

Since $i - j$ identifies the diagonal, shift it into a nonnegative bucket index: `m - i + j` lies in $[1, m+n-1]$, so an array of `m + n` buckets is enough. The reference then:

1. Appends every `mat[i][j]` to `buckets[m - i + j]`.
2. Sorts each bucket in **descending** order.
3. Walks the matrix row by row, column by column, and assigns `mat[i][j] = buckets[m - i + j].pop()`.

The descending sort plus `pop()` from the end hands out values in ascending order. Meanwhile row-major traversal visits any fixed diagonal from its top-left cell to its bottom-right cell, because both coordinates increase together. So the smallest value of a diagonal lands on its first cell, the next on its second, and so on.

```text
buckets = [empty list for _ in range(m + n)]
for i in rows:
    for j in cols:
        buckets[m - i + j].append(mat[i][j])
for bucket in buckets:
    sort bucket descending
for i in rows:
    for j in cols:
        mat[i][j] = buckets[m - i + j].pop()
return mat
```

Each cell is placed in exactly one bucket, and each bucket holds exactly the cells of one diagonal - the key is constant along a diagonal and distinct diagonals get distinct keys. After the refill, every diagonal holds its original multiset in ascending order, and no value ever moves to another diagonal. That is precisely "each diagonal sorted".

## Complexity

- **Time:** `O(mn log min(m,n))` - every one of the `mn` values is bucketed and written back once, and the cost of sorting is dominated by the longest diagonal, whose length is at most `min(m,n)`.
- **Space:** `O(mn)` - the buckets together hold a copy of the matrix.

## Edge cases

- `1 x 1` matrix: one bucket with one value, unchanged.
- Single row or single column: every diagonal has length 1, so the matrix is unchanged.
- Rectangular matrices: the bucket range `m + n - 1` still covers every diagonal.
- Duplicate values on a diagonal: any relative order among equals is fine.
- Diagonals already sorted: the output equals the input.
