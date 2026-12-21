Each employee sits next to their favorite person at a round table; maximize the number of invited employees, with up to `10^5` people and `favorite[i] != i`. The naive trap is to compute the longest cycle and stop - that misses the second seating shape, where mutual pairs with long chains attached beat every cycle.

## The key observation

`favorite` is a functional graph: every node has out-degree one, so each component is one directed cycle with in-trees feeding into it. Two seating shapes are possible:

- A cycle of length at least 3 can seat exactly its members: each person's favorite is their neighbor. Nobody else can join, because both seats beside each cycle member are already taken by cycle members.
- A mutual pair `a <-> b` can seat both plus the longest chain hanging off each of them (a chain `x1 -> x2 -> ... -> a` where each favors the next). Different mutual pairs can be concatenated around one big table: `chain -> a <-> b <- chain`, then the next pair.

So the answer is the maximum of the longest cycle and the sum over all mutual pairs of their two best chain depths.

## Approach

The reference computes both candidates. `max_cycle` walks each unvisited start until it revisits a node, then measures the cycle as `len(path) - index of the revisited node in the path`. `topological_sort` peels nodes with no incoming edges, keeping `dist[v]` as the longest chain ending at `v` (initialized to 1), and finally sums `dist` over nodes that belong to a mutual pair.

```text
max_cycle(fa):
    vis = [false] * n; ans = 0
    for i in 0..n-1:
        if vis[i]: continue
        path = []
        j = i
        while not vis[j]:
            path.append(j); vis[j] = true; j = fa[j]
        if j in path:
            ans = max(ans, len(path) - index of j in path)
    return ans

two_cycle_chains(fa):
    indeg[v] = number of i with fa[i] == v
    dist = [1] * n
    q = [i with indeg[i] == 0]
    while q:
        i = q.pop()
        dist[fa[i]] = max(dist[fa[i]], dist[i] + 1)
        indeg[fa[i]] -= 1
        if indeg[fa[i]] == 0: q.push(fa[i])
    return sum(dist[i] for i where i == fa[fa[i]])

return max(max_cycle(favorite), two_cycle_chains(favorite))
```

Every node reaches exactly one cycle, so a walk either finds its component's cycle or enters one already measured - only `j` in the current path counts. The topological peel never enters a cycle, and it processes a node after all in-tree predecessors, so `dist` ends as the longest chain length; for a mutual pair the two `dist` values are the best chains on each side, and summing over all pairs matches the concatenated-table construction. Both shapes are achievable, so taking the max is optimal.

## Complexity

- **Time:** `O(n)` - each node is visited once per pass.
- **Space:** `O(n)`.

## Edge cases

- All mutual pairs: the whole company can sit, answer `n`.
- One big cycle: the cycle length is the answer.
- Long chains feeding a 2-cycle: they all contribute through `dist`.
- `n = 2` with `[1, 0]`: one mutual pair, answer `2`.
- A tree feeding a cycle of length 3: those extra people cannot sit - shape 1 ignores them.
