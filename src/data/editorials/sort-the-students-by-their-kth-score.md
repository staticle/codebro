An $m \times n$ matrix `score` holds one row per student and one column per exam, and the rows must be reordered so that exam $k$ decreases from top to bottom. The constraint that decides the solution is that every entry is distinct: column $k$ alone is a strict total order on the students, so no tie-breaking rule is needed. The naive traps are sorting by the wrong column, sorting the values inside each row instead of moving whole rows, or comparing entire rows lexicographically - each of those reorders students by something other than their $k$-th score. With $m, n \le 250$ there is no efficiency concern at all: comparison-sorting $m$ rows is trivially fast, and the only real task is expressing "sort rows by one column, descending" correctly.

## Approach

- Use the $k$-th entry of each row as the sort key and sort descending: the Python reference negates the key (`key=lambda x: -x[k]`), the C++ reference passes a comparator `a[k] > b[k]` to `ranges::sort`.
- Return the reordered matrix - the Python version returns a new list, the C++ version sorts `score` in place and returns it.

```text
rows = score sorted by rows[i][k], descending
return rows
```

Because the key depends only on column $k$, the output is a permutation of the input rows ordered so that `out[i][k] >= out[i+1][k]` for every adjacent pair. Since all matrix entries are distinct, this order is unique - there is exactly one correct arrangement, and any correct comparison sort produces it. Rows move as whole units (the comparator swaps entire rows), so no student's scores are ever mixed with another student's.

## Complexity

- **Time:** $O(m \log m)$ comparisons, each $O(1)$; the Python key function computes $m$ keys once. Reading the $m \times n$ input is $O(mn)$.
- **Space:** $O(m)$ for the sorted list of row references in Python; the C++ version sorts in place with $O(\log m)$ stack space.

## Edge cases

- `k = 0`: order by the first exam.
- `k = n - 1`: order by the last exam.
- `m = 1`: a single student, the matrix is returned unchanged.
- Already sorted input: the sort is a no-op.
- Distinct entries: no equal keys, so stability and tie-breaking never matter.
