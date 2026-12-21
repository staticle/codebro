Place the numbers 1..k exactly once in a `k x k` grid so that every row condition `[above, below]` holds and every column condition `[left, right]` holds, or return an empty matrix if that is impossible. Each condition list can hold up to 10^4 pairs, so trying placements is hopeless; the conditions are ordering constraints, one set per axis.

## The key observation

Row conditions only care about the relative vertical order of numbers, and column conditions only about the horizontal order. Each set is a partial order, i.e. a directed graph, and a linear extension exists exactly when the graph is acyclic. A topological sort produces such an order, after which row and column indices can be assigned independently. If either graph has a cycle, no matrix exists.

## Approach

- `f(cond)`: build adjacency lists and indegrees over 1..k, queue every zero-indegree node, and run Kahn's algorithm. If the resulting order has fewer than k nodes, a cycle remains and the function reports failure.
- Compute `row = f(rowConditions)` and `col = f(colConditions)`; if either failed, return `[]`.
- Build `pos`, mapping each value to its index in `col`.
- For each row index `i`, place `row[i]` at `ans[i][pos[row[i]]]`.

```text
f(cond):
    g = adjacency lists on 1..k
    indeg = [0] * (k + 1)
    for (a, b) in cond:
        g[a].append(b)
        indeg[b] += 1
    q = all v with indeg[v] == 0
    order = []
    while q not empty:
        v = q.pop()
        order.append(v)
        for w in g[v]:
            indeg[w] -= 1
            if indeg[w] == 0: q.push(w)
    return order if len(order) == k else failure

row = f(rowConditions)
col = f(colConditions)
if row or col failed: return []
pos = {value: index in col}
ans = k x k zeros
for i, v in row: ans[i][pos[v]] = v
return ans
```

A topological order lists every edge's tail before its head, so placing value `v` in row `index of v in row` makes `above` strictly above `below` for every row condition; the same holds for columns. Distinct values get distinct row and column indices, so each value occupies a unique cell and appears exactly once. Conversely, if a condition graph has a cycle, following the constraints around it would require some number to be strictly above itself - impossible - so `[]` is the only correct answer. Kahn's algorithm leaves a node unprocessed exactly when it lies on or downstream of a cycle, which is why the length check detects the failure.

## Complexity

- **Time:** `O(k + E_row + E_col)` - each value and condition edge is processed once per sort.
- **Space:** `O(k + E)` for the graphs plus `O(k^2)` for the output matrix.

## Edge cases

- Duplicate edges: indegree increments twice and decrements twice, so the result is unchanged.
- A cycle in only one of the two graphs: still return `[]`.
- `k = 2` with contradictory conditions: detected by the length check.
- Values with no constraints appear at arbitrary positions in the topological order; any order is acceptable.
- The empty result is `[]` (in Java, `new int[0][0]`).
- Many valid matrices can exist - the problem accepts any of them, and the topological order fixes one.
