The degree of a vertex in an undirected graph is the number of edges incident to it, and the input is the graph's adjacency matrix: `matrix[i][j] = 1` when vertices `i` and `j` are connected. With `n` up to 100, any correct algorithm fits comfortably; the trap is overthinking the symmetry - counting each edge twice through pairs `(i, j)` and `(j, i)`, or special-casing the diagonal - instead of reading off a row sum.

## Approach

The matrix is symmetric (`matrix[i][j] == matrix[j][i]`) and has a zero diagonal (`matrix[i][i] == 0`), so row `i` contains exactly one entry per edge incident to vertex `i`: a `1` for each neighbor, nothing for the diagonal, and no double counting because symmetry already mirrors every edge. The degree of vertex `i` is therefore the sum of row `i`. The reference solution does exactly that: allocate an array of zeros, and for each row add every entry into `ans[i]`.

```text
ans = [0] * n
for i in range(n):
    for x in matrix[i]:
        ans[i] += x
return ans
```

The invariant is local and immediate: after the inner loop for row `i` finishes, `ans[i]` equals the number of columns `j` with `matrix[i][j] = 1`. Because the diagonal is guaranteed zero, those columns are exactly the neighbors of `i`, which is the definition of the degree; symmetry guarantees the count read from row `i` matches the count from column `i`, so no edge is missed and none is counted twice. Entries are guaranteed to be 0 or 1, so summing the row is identical to counting the ones in it.

## Complexity

- **Time:** `O(n^2)` - every matrix entry is read exactly once.
- **Space:** `O(n)` for the output array; the input is not modified.

## Edge cases

- An isolated vertex: its row sums to zero, contributing a `0`.
- `n = 1`: the only vertex has `matrix[0][0] = 0`, so the answer is `[0]`.
- A complete graph: every row sums to `n - 1`.
- Disconnected graphs: degrees are per-vertex, connectivity is irrelevant.
- Self-loops never need handling: the constraints force a zero diagonal.
- A vertex of degree zero still occupies its slot in the answer; the array is dense, not a list of edges.
