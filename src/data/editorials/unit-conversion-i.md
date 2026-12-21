There are `n` unit types and `n - 1` conversion rules, each `[source, target, factor]` meaning one unit of `source` equals `factor` units of `target`. Return an array where entry `i` is how many units of type `i` make up one unit of type 0, modulo `10^9 + 7`. The guarantee that unit 0 reaches every other unit in exactly one way without reversing edges means the rules form a tree rooted at 0: `n - 1` edges, all pointing away from the root. That tree is the whole problem. The naive trap is searching from 0 separately for every unit, which is `O(n^2)`, or trying to divide along a chain that happens to run backwards - no such chain exists in this input.

## The key observation

Because the path from 0 to any unit is unique, the conversion factor for unit `i` is just the product of the edge factors along that one path. A single traversal from 0 computes all of them at once by passing the running product down to each child.

## Approach

Build an adjacency list of `(target, factor)` pairs, then DFS from unit 0 carrying the product so far. Store the product at each node and recurse with `product * factor % mod`. Every language variant does exactly this.

```text
g = adjacency list: for [s, t, w] in conversions, g[s].append((t, w))
ans = [0] * n

dfs(u, product):
    ans[u] = product
    for (v, w) in g[u]:
        dfs(v, product * w % mod)

dfs(0, 1)
return ans
```

The invariant is that when `dfs(u, product)` is entered, `product` is the product of the factors on the unique path `0 -> u`, reduced modulo `10^9 + 7`. The root starts with the empty product 1. A child's path is its parent's path plus one edge, which is exactly what the recursive call multiplies in. Since the graph is a tree pointing away from the root, every node is visited exactly once and the stored value is the required conversion factor. Modular reduction at each step keeps the numbers bounded, and since it distributes over multiplication the result is the true product modulo the prime.

## Complexity

- **Time:** `O(n)` - each of the `n` nodes and `n - 1` edges is visited once.
- **Space:** `O(n)` for the adjacency list, the answer array and the recursion stack in the worst case.

## Edge cases

- `n = 2`: one rule, answer `[1, factor]`.
- A factor of 1: the child inherits its parent's product.
- Factors near `10^9`: reduce after every multiplication; in C use 64-bit arithmetic before the modulo.
- A long chain: the deepest unit's answer is the product of all edges, and recursion depth reaches `n`.
- Unit 0 itself: the empty product gives 1, as required.
