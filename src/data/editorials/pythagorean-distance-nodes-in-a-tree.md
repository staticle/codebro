You are given a tree with `n` nodes and three distinct targets `x`, `y`, `z`. A node is special when its three tree distances to the targets, sorted ascending, form a Pythagorean triplet $a^2 + b^2 = c^2$. With `n` up to 10^5, running a BFS from every node is 10^10 work, and squaring distances of up to 10^5 overflows 32-bit integers. The reference solution needs only three BFS traversals.

## The key observation

The predicate for a node depends only on its distances to the three fixed targets, and distance from a fixed source in an unweighted tree is one BFS. So the three distance arrays `d1`, `d2`, `d3` can each be computed with a single traversal; no pairwise node distances and no path machinery are needed.

## Approach

1. Build an adjacency list from `edges`.
2. Run BFS from `x`, from `y`, and from `z` to obtain the three distance arrays.
3. For each node, sort its triple of distances into $a \le b \le c$ and count the node when $a^2 + b^2 = c^2$.

```text
g = adjacency list from edges
d1 = bfs(x); d2 = bfs(y); d3 = bfs(z)
ans = 0
for each node u:
    sort (d1[u], d2[u], d3[u]) as a <= b <= c
    if a*a + b*b == c*c: ans += 1
return ans
```

BFS on an unweighted graph computes exact hop distances, so each triple is the true distance triple of the node. The triplet condition is order-insensitive in the sense that sorting puts the largest value last; since $c$ is the maximum, it is the only candidate hypotenuse - if $a^2 + b^2 = c^2$ fails for the sorted order, no permutation can succeed. Distances are at most $n - 1 < 2^{17}$, so squares reach about $10^{10}$; the references compute the check in 64-bit integers, which is required because the product does not fit in 32 bits. A node coinciding with a target gets distance 0 there, and $(0, b, b)$ passes because $0 + b^2 = b^2$ - the examples confirm such nodes count as special.

## Complexity

- **Time:** $O(n)$ - three BFS traversals plus one linear scan of the nodes.
- **Space:** $O(n)$ for the adjacency list and the three distance arrays.

## Edge cases

- A node equal to one of the targets: distance 0 still forms a triplet when the other two distances are equal.
- Star-shaped trees: every leaf is at distance 1 from the center and 2 from other leaves.
- Path-shaped trees: distances can be up to `n - 1`, making the 64-bit check essential.
- `x`, `y`, `z` are guaranteed distinct, so two of the three distances are never 0 at the same node.