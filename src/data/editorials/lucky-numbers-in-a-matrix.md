Given an `m x n` matrix of distinct integers, return every lucky number: an element that is the minimum of its row and the maximum of its column, in any order. The matrix is at most `50 x 50`, so the naive trap - checking each element by scanning its whole row and column - is `O(mn(m+n))`; on the largest input that is still small, but it repeats work for every element. Precomputing the extrema is both simpler and linear.

## The key observation

The set of row minima and the set of column maxima contain exactly the candidates. An element is lucky iff its value lies in both sets: it is some row's minimum and some column's maximum. Because all entries are distinct, the intersection cannot be ambiguous - each value identifies one cell, and no duplicates can appear.

## Approach

The reference solution computes both sets and intersects them:

- `rows = { min(row) for row in matrix }`.
- `cols = { max(col) for col in zip(*matrix) }` - `zip(*matrix)` iterates the columns.
- Return `list(rows & cols)`.

```text
rows = set of min(row) for each row
cols = set of max(col) for each column
return list(rows & cols)
```

If `x` is lucky it is its row's minimum and its column's maximum, so it belongs to both sets. Conversely if `x` is in both, it is the minimum of some row `i` and the maximum of some column `j`; since values are distinct, the entry at `(i, j)` is exactly `x`, making it lucky. The intersection therefore contains exactly the lucky numbers, and set semantics already remove any multiplicity concerns.

## Complexity

- **Time:** `O(m * n)` - one pass for row minima, one pass over the transpose for column maxima, and set operations on `O(min(m, n))` elements.
- **Space:** `O(m + n)` extra for the two sets (the transpose is consumed lazily by `zip`).

## Edge cases

- A `1 x 1` matrix: the only entry is both row minimum and column maximum, so it is returned.
- A single row: every entry is a column maximum, so only the row's minimum can be lucky.
- A single column: only the column's maximum can be lucky, and it must also be its row's minimum.
- The intersection can be empty; returning an empty list is valid.
- Order is unrestricted, so set iteration order is acceptable.
