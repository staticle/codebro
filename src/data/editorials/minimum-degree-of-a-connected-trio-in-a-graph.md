A trio is three nodes with all three pairwise edges, and its degree counts edges leaving the trio - edges with exactly one endpoint inside it. Return the smallest such degree, or `-1` if no trio exists. With $n \le 400$ and up to $n(n-1)/2$ edges, the trap is enumerating combinations of edges or doing expensive per-triangle neighborhood work. The constraint that matters is that $n$ is small enough for $O(n^3)$ when each edge test is $O(1)$.

## The key observation

The degree of a trio $\{i,j,k\}$ is $\deg(i) + \deg(j) + \deg(k) - 6$. Each of the three internal edges is counted twice in the degree sum, once at each endpoint, so the internal contribution is 6; every external edge touches exactly one trio member and is counted exactly once. Once a triangle is identified, its degree is a constant-time formula.

## Approach

1. Build an $n \times n$ boolean adjacency matrix and a degree array from the edges, converting the 1-indexed input to 0-indexed.
2. Loop over triples `i < j < k`. Skip unless `g[i][j]` is an edge, then require both `g[i][k]` and `g[j][k]`.
3. For every accepted triple, compute `deg[i] + deg[j] + deg[k] - 6` and keep the minimum.
4. Return the minimum, or `-1` if no triple was accepted.

```text
g = false matrix n x n
deg = [0] * n
for (u, v) in edges:
    u, v = u - 1, v - 1
    g[u][v] = g[v][u] = true
    deg[u] += 1, deg[v] += 1
ans = infinity
for i in 0 .. n-1:
    for j in i+1 .. n-1:
        if g[i][j]:
            for k in j+1 .. n-1:
                if g[i][k] and g[j][k]:
                    ans = min(ans, deg[i] + deg[j] + deg[k] - 6)
return -1 if ans == infinity else ans
```

Every set of three nodes appears exactly once as `i < j < k`, and the three adjacency tests accept exactly the trios, so all and only trios are scored. For an accepted trio the degree formula counts each external edge exactly once and subtracts exactly the six double-counted internal endpoints, matching the definition. The running minimum is therefore the minimum trio degree, and it remains at infinity exactly when no trio was accepted, which maps to `-1`.

## Complexity

- **Time:** $O(n^3)$ - three nested loops with constant-time checks, about 10 million triples at $n = 400$, and the `g[i][j]` guard prunes most of them.
- **Space:** $O(n^2)$ for the adjacency matrix plus $O(n)$ for degrees.

## Edge cases

- No triangle, such as a path or any tree: returns `-1`.
- A triangle isolated from the rest of the graph: degree 0, the minimum possible - the second example.
- `n = 2`: no triple exists, returns `-1`.
- Nodes outside a trio still matter when connected to it; their edges are exactly the external ones the formula counts.
- The input is 1-indexed; forgetting the conversion shifts every check and breaks the matrix.
- The graph may be sparse, but the matrix keeps every edge test $O(1)$, which is what makes the cubic loop viable.
