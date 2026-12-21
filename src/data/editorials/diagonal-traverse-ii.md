Given a ragged 2D array with up to $10^5$ total elements, return its elements in diagonal order: group cells by `i + j`, order the groups by increasing `i + j`, and inside a group go bottom-up, i.e. larger row first. The examples show the expected order for a square and a ragged matrix.

The naive trap is walking the diagonals with index arithmetic. With up to $10^5$ rows and rows of wildly different lengths, a loop over every diagonal and every row tests many out-of-range cells - the number of `(diagonal, row)` pairs can dwarf the element count. The reference instead sorts, which handles raggedness uniformly.

## Approach

1. Flatten the matrix into tuples `(i + j, j, value)`.
2. Sort the tuples lexicographically.
3. Emit the values in sorted order.

```text
entries = []
for i, row in nums:
    for j, v in row:
        entries.append((i + j, j, v))
sort entries lexicographically
return [v for (_, _, v) in entries]
```

Why `j` as the tie-breaker? Within one diagonal the row and column are linked by `i + j = d`, so `i = d - j`. Bottom-up means decreasing `i`, which is increasing `j`. Sorting by `(d, j)` therefore puts diagonals in order and, within a diagonal, lists ascending columns - the required bottom-up order. Two cells on the same diagonal can never share a column (that would force the same row too), so the key is unique and the sorted order is unambiguous.

The sort key argument also proves correctness: cells with equal `i + j` are exactly the cells of one diagonal, the primary key orders the diagonals as the traversal requires, and the secondary key reproduces the bottom-up order inside each. Extraction of the third component loses nothing because the key determines the order completely.

## Complexity

- **Time:** $O(N \log N)$ where $N$ is the total number of elements - building the tuples is linear, the comparison sort dominates.
- **Space:** $O(N)$ for the tuples and the output; the sort itself adds $O(\log N)$ stack in typical implementations.

## Edge cases

- A single row `[[1,2,3]]`: one element per diagonal, output `[1,2,3]`.
- A single column `[[1],[2],[3]]`: `i + j` increases down the column, output `[1,2,3]`.
- Ragged rows, as in the second example: short rows simply contribute fewer tuples; no bounds checks are needed.
- Rows of length one mixed with long rows: the diagonal order still interleaves them correctly because only `i + j` matters.
- Repeated values: the key includes position, so equal values are not merged or reordered incorrectly.
- A row that is much longer than the rest: its cells spread across many diagonals, each ordered by column.
