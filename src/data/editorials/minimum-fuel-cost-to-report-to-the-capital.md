Each city of a tree on `n <= 10^5` cities has one representative, all heading for capital `0`, and every car holds `seats` people. Fuel is one liter per road, and cars can meet and pool passengers. Minimize the total liters. The naive trap is to model cars individually - too many states - or to send every representative alone, which overcounts whenever `seats > 1`. The right view is to count how many cars must cross each edge.

## The key observation

For an edge between a subtree of size `t` and its parent, exactly `t` representatives must cross it, and one car carries at most `seats`. So at least `ceil(t / seats)` cars must cross, and that many suffice by packing cars as full as possible. Each crossing costs one liter regardless of direction, and different edges share no fuel, so the total is the sum over edges of `ceil(subtree size / seats)`.

## Approach

- Build the undirected adjacency list.
- `dfs(a, fa)` returns the number of representatives in `a`'s subtree:
  - start with `sz = 1` for `a` itself;
  - for each child `b != fa`, take `t = dfs(b, a)`, add `ceil(t / seats)` liters, and add `t` to `sz`;
  - return `sz`.
- Call `dfs(0, -1)` and return the accumulated fuel.

```text
ans = 0
dfs(a, fa):
    sz = 1
    for b in g[a]:
        if b == fa: continue
        t = dfs(b, a)
        ans += ceil(t / seats)
        sz += t
    return sz
dfs(0, -1)
return ans
```

By induction on the subtree, `dfs` returns exactly the number of representatives below its node: one per node, summed over children. For the edge to a child `b`, all `t` people below `b` must cross it, so at least `ceil(t/seats)` cars do; conversely, grouping people into cars as full as possible achieves exactly that many crossings. Passengers can change cars at nodes, so capacity can be pooled on the way up without extra cost, and making one edge optimal never forces another edge to be worse. The per-edge lower bounds are therefore simultaneously achievable, and their sum is the minimum fuel.

## Complexity

- **Time:** `O(n)` - every node and edge is visited once.
- **Space:** `O(n)` for the adjacency list and the recursion stack.

## Edge cases

- `n = 1` (no roads): nobody travels, answer `0`.
- `seats = 1`: each representative drives alone, so the cost is the sum of subtree sizes over all edges.
- `seats >= n`: one car per edge suffices, and the answer is at most `n - 1`.
- Star tree: each leaf edge costs one liter, so the answer is the number of leaves.
- A chain with `seats = 1` costs `n(n-1)/2`; use 64-bit arithmetic.
- A deep chain can overflow the recursion stack; an iterative post-order is equivalent.
