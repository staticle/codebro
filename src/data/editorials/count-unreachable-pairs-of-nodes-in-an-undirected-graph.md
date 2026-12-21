Given an undirected graph on `n` nodes, count unordered pairs of distinct nodes that cannot reach each other - that is, pairs lying in different connected components. With `n` up to 10^5 and up to 2·10^5 edges, checking every pair is about 5·10^9 comparisons, far too slow. The trap is to think the structure of the graph matters beyond its components; it does not, so one traversal per component is enough, and the counting can be done while the components are discovered.

## Approach

- Build an adjacency list from `edges`.
- Walk nodes `0..n-1`; for each unvisited node, run a DFS that marks its component and returns its size `t`.
- Keep `s`, the total number of nodes in components processed so far. Every node of the new component is unreachable from every one of those `s` nodes, so add `s * t` to the answer, then set `s += t`.
- Equivalently, the answer is `C(n, 2) - sum C(t, 2)` over components.

```text
g = adjacency list of n nodes
vis = [false] * n
ans = 0
s = 0
for i in 0..n-1:
    t = dfs_size(i)          # marks the whole component, returns its size
    ans += s * t
    s += t
return ans
```

Each unordered pair in different components is counted exactly once: when the later of its two components (in the processing order) is discovered, the other node is already inside `s`. Pairs in the same component are never counted, because the two endpoints are always added together by one DFS. So the accumulated value is exactly the number of unreachable pairs. The count reaches about `n(n-1)/2 ≈ 5·10^9`, which overflows a 32-bit integer, so the accumulator must be 64-bit.

## Complexity

- **Time:** `O(n + m)` for `n` nodes and `m` edges - each node and each edge is visited once.
- **Space:** `O(n + m)` for the adjacency list, plus `O(n)` for the visited array and recursion stack.

## Edge cases

- No edges: every pair is unreachable, answer `n(n-1)/2`.
- A fully connected graph: one component, answer `0`.
- `n = 1`: no pairs, answer `0`.
- Isolated nodes are size-1 components and still contribute pairs.
- The answer can exceed the 32-bit range; use a 64-bit accumulator.
- Self-loops do not occur (`a_i != b_i`), so no edge handling special cases are needed.
