Each cell of a matrix gets a rank: ranks start at 1, and within any row or column larger values must get larger ranks, equal values equal ranks, and the whole assignment should be as small as possible. The test data guarantees the answer is unique. The naive trap is to process cells in sorted order and immediately assign each cell `1 + max(row max, column max)`: cells that share a row or column and have the same value are forced to share a rank, and independent processing can hand them different ones.

## The key observation

Only cells with equal values can be tied. Within one value group, two cells connected through a chain of shared rows or columns must receive the same rank, which is exactly a connectivity question over a bipartite graph: rows on one side, columns on the other, and a cell of value $v$ is an edge between its row and its column. Different connected components of the same value are independent.

## Approach

Group cells by value and process the distinct values in ascending order, maintaining `rowMax[i]` and `colMax[j]`: the largest rank assigned so far in row $i$ and column $j$.

1. For the current value, union row $i$ with column $j$ (offset by $m$) for every cell of that value.
2. For each cell, compute the requirement `max(rowMax[i], colMax[j])` and keep the maximum per component root - all cells in one component share a rank.
3. Assign each cell `1 + rank[root]`, writing it into the answer and updating `rowMax[i]` and `colMax[j]`.
4. Reset every row and column node touched by this value so components do not leak into the next value group.

```text
group = map value -> cells (i, j)
rowMax = [0]*m; colMax = [0]*n; ans = zeros(m, n)
uf = UnionFind(m + n)
for v in sorted(group):
    for (i, j) in group[v]: uf.union(i, j + m)
    rank = {}
    for (i, j) in group[v]:
        r = uf.find(i)
        rank[r] = max(rank[r], rowMax[i], colMax[j])
    for (i, j) in group[v]:
        ans[i][j] = 1 + rank[uf.find(i)]
        rowMax[i] = colMax[j] = ans[i][j]
    for (i, j) in group[v]:
        uf.reset(i); uf.reset(j + m)
return ans
```

Processing values in ascending order means every rank a cell must exceed is already known. For one value group, a cell's rank must exceed the maximum rank in its row and column and must equal the rank of any equal-valued cell sharing a row or column, transitively. Taking the maximum over a component and adding one is the smallest assignment satisfying both, and distinct components never share a row or column, so assignments cannot conflict. Resetting keeps each group's ties local. By induction over the sorted values, every cell receives its minimal feasible rank.

## Complexity

- **Time:** $O(mn \log(mn))$ to sort and group the values, plus $O(mn\,\alpha(m+n))$ union-find work.
- **Space:** $O(mn)$ for the answer and the groups, and $O(m+n)$ for the union-find arrays and row/column maxima.

## Edge cases

- All values equal: every cell in a connected row/column component gets rank 1.
- Negative values: ordering is numeric and handled by sorting.
- A single row or single column: cells in it must be ranked strictly by value.
- Repeated rows or columns: identical values tie through the shared columns.
- Ranks stay below $m+n$, so 32-bit integers are ample even though cell values reach $10^9$.
