Mark every endpoint of every longest simple path in a tree with up to $10^5$ nodes. There can be many diameter paths at once - a spider with three long legs has one for each pair of legs - and enumerating all node pairs is $O(n^2)$, far too slow. The tree's structure makes a two-pass BFS the right tool.

## The key observation

The farthest node from any start is always an endpoint of some diameter, and the classic two-BFS procedure finds a full diameter $(a, b)$ of length $d$. The reference then marks node $i$ special exactly when its distance from $a$ equals $d$ or its distance from $b$ equals $d$ - two distance arrays, not just one, because an endpoint can be at diameter distance from only one of the two found endpoints (in the second example, node 5 is at distance $d$ from node 0 but only distance 2 from node 4).

## Approach

Build the adjacency list, then run BFS three times: from 0 to find a farthest node `a`; from `a` to find the other endpoint `b` and the distance array `dist1`, with `d = dist1[b]`; from `b` to get `dist2`. Finally scan all nodes and mark $i$ when `dist1[i] == d` or `dist2[i] == d`.

```text
build adjacency list g from edges
bfs(start):
    dist = [-1] * n; dist[start] = 0; queue = [start]; far = start
    while queue not empty:
        u = pop front
        if dist[u] > dist[far]: far = u
        for v in g[u] with dist[v] == -1:
            dist[v] = dist[u] + 1; push v
    return far, dist
a = bfs(0).far
b, dist1 = bfs(a)
_, dist2 = bfs(b)
d = dist1[b]
for i in 0..n-1:
    if dist1[i] == d or dist2[i] == d: mark i
return marked binary string
```

Correctness has two directions. If $\text{dist}_a(i) = d$, the path $a \to i$ has maximum possible length, so it is a diameter and $i$ is its endpoint; same for $b$. Conversely, suppose $v$ ends a diameter $(v, w)$ but $\text{dist}_a(v) < d$ and $\text{dist}_b(v) < d$. Let $p$ be the node where $v$'s branch meets the $a$–$b$ path and $r = \text{dist}(p, v)$; the two strict inequalities force $r$ to be smaller than both segments around $p$. The path $v \to w$ must pass through $p$, so $\text{dist}(p, w) = d - r$; checking which branch of $p$ that places $w$ in then makes $\text{dist}(a, w)$ or $\text{dist}(b, w)$ exceed $d$, impossible for a diameter. So every endpoint is marked, and every marked node lies on a length-$d$ path to $a$ or $b$, hence is an endpoint.

## Complexity

- **Time:** $O(n)$ - three BFS traversals plus one scan.
- **Space:** $O(n)$ for the adjacency list and two distance arrays.

## Edge cases

- $n = 2$: both nodes are endpoints, answer `"11"`.
- Path graphs: exactly the two leaves are marked.
- Ties for farthest node: any farthest node is a valid endpoint, so breaking ties by BFS order is safe.
- Stars and spiders: many endpoints, all marked by the distance test.
- Internal nodes on a diameter that are not endpoints: their distances to both $a$ and $b$ are less than $d$, so they stay `'0'`.