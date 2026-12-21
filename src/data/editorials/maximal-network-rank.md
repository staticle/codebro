Cities and bidirectional roads form an undirected graph, and the network rank of two distinct cities is the number of roads touching at least one of them. We need the maximum rank over all pairs. The naive traps are recomputing the union per pair by scanning every road, or forgetting that a road joining the two cities is counted once, not twice. With `n <= 100`, all pairs can be checked directly once degrees and adjacency are known.

## Approach

- Build an `n x n` adjacency matrix `g` with `g[a][b] = g[b][a] = 1` for each road (pairs are unique, so no multiplicity handling is needed).
- Maintain a degree array `cnt`.
- For every pair `a < b`, compute `cnt[a] + cnt[b] - g[a][b]` and keep the maximum.

```text
g = n x n zeros
cnt = [0] * n
for (a, b) in roads:
    g[a][b] = g[b][a] = 1
    cnt[a] += 1
    cnt[b] += 1
ans = 0
for a in 0 .. n - 1:
    for b in a + 1 .. n - 1:
        ans = max(ans, cnt[a] + cnt[b] - g[a][b])
return ans
```

The number of roads incident to `a` or `b` is the size of the union of their incident road sets. By inclusion-exclusion that is `deg(a) + deg(b)` minus the size of the intersection. A road lies in both sets only if it touches both cities, meaning it is the road `a-b`, and there is at most one such road - exactly what `g[a][b]` records. So each pair's expression is its true network rank, and the loop takes the maximum over all pairs, which is the maximal network rank by definition.

## Complexity

- **Time:** `O(n^2 + E)` - building the matrix costs `E`, and the pair scan is `n(n-1)/2`.
- **Space:** `O(n^2)` for the adjacency matrix, plus `O(n)` for degrees.

## Edge cases

- No roads: every rank is 0.
- Two cities joined by one road: `1 + 1 - 1 = 1`.
- Cities in different components: the rank simply adds their degrees.
- A complete graph on `n` cities: the answer is `2n - 3` for `n >= 2`.
- Isolated cities are still valid pair members and can combine with a hub.
