We must connect all points at minimum total Manhattan distance. Any connected edge set contains a spanning tree, and dropping extra edges only lowers the cost, so the answer is the weight of a minimum spanning tree of the complete graph whose edge weights are Manhattan distances. The trap is solving a shortest-path problem instead: a Dijkstra tree minimizes distance from one source, not total edge weight. Another trap is sorting all $n(n-1)/2$ edges when the graph is dense and a quadratic Prim needs no sort at all.

## Approach

- Keep `dist[i]`, the cheapest known edge from the growing tree to point `i`; start with `dist[0] = 0` and the rest infinity. No point is in the tree yet.
- Repeat `n` times:
- Pick the unvisited point `i` with the smallest `dist`.
- Mark `i` visited and add `dist[i]` to the answer.
- For every unvisited `j`, relax `dist[j] = min(dist[j], |x_i - x_j| + |y_i - y_j|)`.

```text
dist = [infinity] * n
dist[0] = 0
vis = [False] * n
ans = 0
repeat n times:
    i = unvisited index with minimum dist
    vis[i] = True
    ans += dist[i]
    for j in 0..n-1 where not vis[j]:
        d = abs(x[i] - x[j]) + abs(y[i] - y[j])
        dist[j] = min(dist[j], d)
return ans
```

This is Prim's algorithm, and the invariant is that `dist[j]` is the cheapest edge from the current tree to `j` for every unvisited `j`. The chosen `i` therefore has the cheapest edge crossing the cut between the tree and the rest, and by the cut property such a light edge belongs to some minimum spanning tree. After `n` rounds the tree spans every point and its total is minimal. The answer is well defined because the problem's "exactly one simple path between any two points" is exactly the definition of a tree, and Manhattan distances make the graph complete, so a spanning tree always exists.

## Complexity

- **Time:** `O(n^2)` - `n` rounds, each scanning and relaxing `n` points. Sorting the $O(n^2)$ edges instead would cost `O(n^2 log n)`.
- **Space:** `O(n)` for `dist` and `vis` if distances are computed on the fly; the reference precomputes an `n x n` distance matrix, making it `O(n^2)`.

## Edge cases

- `n = 1`: nothing to connect, answer 0.
- Negative coordinates: the absolute difference handles them.
- Very large coordinates ($\pm 10^6$): a single edge is at most $4 \cdot 10^6$, but the total can exceed 32-bit range, so accumulate in 64-bit.
- Equal distances: any tie-breaking choice yields the same minimum.
- Points in a line: the MST is just the chain of consecutive points.
