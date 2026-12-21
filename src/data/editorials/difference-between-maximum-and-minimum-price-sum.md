Given a tree with a price on every node, root it at any node and measure that root's cost as the maximum price sum of a path starting there minus the minimum. Return the largest cost over all roots. With `n` up to `10^5`, running a DFS per root is `O(n^2)` - the trap - but one DFS can evaluate every root at once.

## The key observation

Prices are positive, so for a fixed root the minimum path is the root alone (any longer path adds positive prices) and the maximum path ends at a leaf. Hence `cost(r) = max over leaves l of pathSum(r, l) - price[r]`. Taking the maximum over roots too, the answer is `max over pairs (u, v), v a leaf, of pathSum(u, v) - price[v]`: every pair gives a root `v` whose maximum path reaches `u`, and every root's cost is such a pair. A tree DP can combine two downward branches at their LCA.

## Approach

Root the tree arbitrarily at `0`. `dfs(i, parent)` returns two values:

- `a` - the maximum sum of a downward path starting at `i` (it may end anywhere, including at `i`).
- `b` - the maximum sum of a downward path from `i` to a leaf, excluding that leaf's price.

For a child `j` returning `(c, d)`, the sides combine in either orientation - `a + d` ends `j`'s side at a leaf, `b + c` ends the seen side at a leaf - and both are candidates for `pathSum(u, v) - price[v]`. Then fold the child in: `a = max(a, price[i] + c)` and `b = max(b, price[i] + d)`.

```text
ans = 0
dfs(i, parent):
    a = price[i]; b = 0
    for j in neighbors(i) where j != parent:
        (c, d) = dfs(j, i)
        ans = max(ans, a + d, b + c)
        a = max(a, price[i] + c)
        b = max(b, price[i] + d)
    return (a, b)
dfs(0, -1)
return ans
```

By induction on the subtree, `a` is the best downward path sum from `i` and `b` the best leaf-path sum minus the leaf price; initially `a = price[i]` (the path `[i]`) and `b = 0` (correct when `i` is a leaf). When child `(c, d)` arrives, `a` and `b` summarize earlier children, so `a + d` is a real simple path from a node under an earlier branch through `i` to a leaf under `j`, minus that leaf's price, and `b + c` is the mirror image. Every simple path has a unique topmost node (its LCA when rooted at 0), and there its halves lie in distinct child subtrees or one half is just the node, so every ordered pair `(u, v)` with `v` a leaf is considered. Since `a` and `b` are maxima, no pair exceeds some candidate and every candidate is a real pair's value, so the maximum is exact.

## Complexity

- **Time:** `O(n)` - each edge is visited once from each side.
- **Space:** `O(n)` for the adjacency list plus the recursion stack.

## Edge cases

- `n = 1`: no children, answer stays 0 - both paths are the single node.
- A chain: the best root is an end.
- A star: paths run between leaves through the center.
- Equal prices: every path sum is its length, so the answer is the tree's diameter.
- Sums: up to `10^5 * 10^5 = 10^{10}`, which overflows 32 bits - Java returns `long` and Rust uses `i64`.
- Deep recursion on a chain: an iterative traversal avoids stack limits.
