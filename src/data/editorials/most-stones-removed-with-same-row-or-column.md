We may remove a stone whenever another remaining stone shares its row or its column, and want the maximum number of removals, with at most 1000 stones. The naive trap is simulating removals - trying orders, or recomputing who is still connected after each one - which is expensive and needs a proof that the chosen order is optimal anyway. The reference models the row/column relation as a graph and uses union-find, counting only the merges that succeed.

## The key observation

Connect two stones when they share a row or a column. Within a connected component of `s` stones, exactly `s - 1` can be removed: at least one must stay, because the final stone in a component shares nothing with any other remaining stone, and `s - 1` is achievable by repeatedly removing a leaf of a spanning tree of the component. Different components never interact, so the answer is `n - (number of components)`, which is exactly the number of successful unions in Kruskal-style union-find.

## Approach

- Initialize a disjoint-set structure over the `n` stones, each in its own set, with a counter `ans = 0`.
- For every pair `(i, j)` with `j < i`, if `stones[i]` and `stones[j]` share a row or a column, union them.
- If the union actually merged two different sets, increment `ans`; if they were already connected, do nothing.
- Return `ans`.

```text
uf = DisjointSet(n)
ans = 0
for i in 0..n-1:
    for j in 0..i-1:
        if stones[i][0] == stones[j][0] or stones[i][1] == stones[j][1]:
            if uf.union(i, j):
                ans += 1
return ans
```

A union returns `true` exactly when it joins two previously separate components, so `ans` counts edges of a spanning forest: after all pairs are processed, it equals `n` minus the number of components. That matches `sum(s_c - 1)` over components, which is the maximum removable count argued above. The pairwise scan is valid because connectivity is transitive - chaining through intermediate stones is captured by later unions even when two stones share neither coordinate directly.

## Complexity

- **Time:** `O(n^2)` pair checks, each with near-constant `O(alpha(n))` union-find work - about a million checks at `n = 1000`.
- **Space:** `O(n)` for the parent and size arrays.

## Edge cases

- One stone: no pair exists, answer `0`.
- All stones in one row (or column): one component, answer `n - 1`.
- No two stones share anything: `n` components, answer `0`.
- A stone alone in its row and column: it is its own component and stays.
- Coordinate values up to `10^4` do not matter - only equality is used, so no coordinate compression is needed in this pairwise approach.
