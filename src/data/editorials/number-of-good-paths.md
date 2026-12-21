A good path is a simple path in a tree whose endpoints carry the same value and whose every node is at most that value. Count distinct good paths, counting a single node as a path and a path once regardless of direction. With $n$ up to $3 \cdot 10^4$, trying every pair of endpoints is $O(n^2)$ and too slow. The tree structure and the value condition suggest processing nodes by value: a path is good exactly when its maximum equals its endpoints' shared value.

## The key observation

Sort nodes by value and think of a threshold $v$: the subgraph induced by nodes with value $\le v$. Any two nodes of value exactly $v$ that are connected in that subgraph have a unique tree path between them lying entirely inside it, so every node on the path is $\le v$ and the endpoints are $v$ - a good path. Conversely every good path with endpoint value $v$ lies in this subgraph. So the good paths with maximum $v$ are exactly the pairs of $v$-valued nodes that become connected when the threshold reaches $v$.

## Approach

Maintain a disjoint-set union over nodes, adding nodes in increasing value order. For each component, keep a count of how many nodes of each value it contains. Start `ans = n` for the single-node paths. When node `a` with value `v` is processed, examine each neighbor `b` with value $\le v$: if they are in different components, all pairs formed by a $v$-node in `a`'s component and a $v$-node in `b`'s component become connected now, so add the product of the two counts, then union.

```text
parent[i] = i, count[i][vals[i]] = 1 for every i
ans = n
for (v, a) in nodes sorted by value:
    for b in neighbors(a):
        if vals[b] > v: continue
        pa, pb = find(a), find(b)
        if pa == pb: continue
        ans += count[pa][v] * count[pb][v]
        parent[pa] = pb
        count[pb][v] += count[pa][v]
return ans
```

Invariant: after processing every node of value $\le v$, the components are exactly the connected components of the induced subgraph on those nodes, and `ans` counts every good path whose maximum is $\le v$. A union happens only along a tree edge whose other endpoint already has value $\le v$, so components stay connected subtrees of the induced subgraph, and every induced connection is eventually made. The added product counts the new $v$-valued pairs, and each pair is counted exactly once - at the union that first connects it. Pairs of equal-valued nodes in one component correspond bijectively to good paths, since the unique tree path between them stays in the component. Single nodes were counted up front.

## Complexity

- **Time:** $O(n \log n)$ for sorting, plus $O(n \alpha(n))$ union-find work with average $O(1)$ hash-map updates.
- **Space:** $O(n)$ for the graph, the parent array and the per-component counters.

## Edge cases

- `n = 1`, no edges: answer 1.
- All values equal: the whole tree is one component, so every pair is good: $n + \binom{n}{2}$.
- Two equal maxima separated by lower nodes: still a good path, because intermediates only need to be $\le$ the endpoint value.
- Duplicate values inside one branch: each pair counts.
- Star with a low center and high leaves: every leaf pair is good.
- Answer magnitude: at most $n + \binom{n}{2} \approx 4.5 \cdot 10^8$ for $n = 3 \cdot 10^4$, within 32-bit signed range.
