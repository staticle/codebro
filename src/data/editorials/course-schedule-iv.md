We have a directed acyclic prerequisite graph on at most 100 courses and up to $10^4$ queries asking whether course `u` is a prerequisite of course `v` - possibly indirectly. The naive answer runs a DFS/BFS per query, which is $O(q \cdot (V + E))$ and repeats the same reachability work thousands of times. The trap is forgetting indirect chains (`[1,2]` and `[2,0]` imply `1` is a prerequisite of `0`), or answering only from the direct edge list.

## The key observation

With `V <= 100`, all-pairs reachability fits easily: a boolean `V x V` matrix and Floyd-Warshall's triple loop is about $10^6$ operations, after which every query is a single lookup.

## Approach

1. Create `f[i][j] = false` for all pairs and set `f[a][b] = true` for every direct prerequisite `[a, b]`.
2. Run Floyd-Warshall with `k` as the intermediate course: if `f[i][k]` and `f[k][j]`, set `f[i][j] = true`.
3. Map each query `[u, v]` to `f[u][v]`.

```text
f = n x n false
for (a, b) in prerequisites: f[a][b] = true
for k = 0 .. n-1:
    for i = 0 .. n-1:
        for j = 0 .. n-1:
            if f[i][k] and f[k][j]: f[i][j] = true
return [f[u][v] for (u, v) in queries]
```

After the iteration with intermediate `k`, `f[i][j]` is true exactly when a path from `i` to `j` exists whose internal vertices are all at most `k`. This is the standard induction: such a path either avoids `k`, or splits into `i -> k` and `k -> j` paths whose internal vertices are smaller than `k`, both already recorded. The base case before any iteration is exactly the direct edges. After `k = n - 1` the matrix is full reachability, which is precisely "is a prerequisite of", so each query answer is correct.

## Complexity

- **Time:** $O(V^3 + q)$ - the triple loop dominates and each query is $O(1)$. The graph being acyclic is not needed by the algorithm.
- **Space:** $O(V^2)$ for the reachability matrix.

## Edge cases

- No prerequisites: the matrix stays false and all queries answer false.
- A direct edge queried in its given direction: true immediately.
- A query in the reverse direction: false, since the graph is acyclic.
- Long chains: the closure propagates through them regardless of length.
- Repeated queries: answered independently, each in constant time.
