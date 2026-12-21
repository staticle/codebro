Given a tree with node values, delete edges so every connected component has the same total value, and maximize the number of deleted edges. With $n$ up to $2 \times 10^4$, deleting $k-1$ edges yields $k$ components, so the goal is the largest $k$ for which the tree splits into $k$ equal-sum pieces. The naive trap is to enumerate edge subsets or binary search a component value; the total sum pins everything down: with $k$ pieces each piece must be exactly $t = s/k$. Also, the piece containing a maximum-valued node has value at least $mx$, so $t \ge mx$, hence $k \le s/mx$, and trivially $k \le n$.

## Approach

Try $k$ from $\min(n, s/mx)$ downward, but only divisors of $s$. For a divisor $k$, run a post-order DFS with target $t = s/k$ that returns the residual sum passed to the parent:

- accumulate the node value plus the residuals of children;
- if a child reports `-1`, propagate `-1`;
- if the accumulated sum exceeds $t$, return `-1` - the parent can only add more;
- if it equals $t$, the component is complete: cut the edge to the parent and return `0`;
- otherwise return the partial sum upward.

If the root returns `0`, every piece is exactly $t$ and there are exactly $k$ of them; return $k-1$. If no $k$ works, return `0`.

```text
dfs(i, parent):
    x = nums[i]
    for j in graph[i], j != parent:
        y = dfs(j, i)
        if y == -1: return -1
        x += y
    if x > t: return -1
    return 0 if x == t else x

s = sum(nums), mx = max(nums)
for k = min(n, s / mx) down to 2:
    if s mod k == 0:
        t = s / k
        if dfs(0, -1) == 0: return k - 1
return 0
```

In any valid split into $k$ pieces of value $t$, consider the bottom-up DFS. Every subtree either lies strictly inside one piece or is a union of whole pieces plus a residual. A residual equal to $t$ must be cut: keeping it would make its piece exceed $t$, since all values are positive. A residual above $t$ can never be repaired because ancestors only add. So the DFS accepts exactly the forced splits, and a root result of `0` means the cuts produce $k$ pieces of value $t$. Scanning $k$ downward returns the largest achievable piece count, i.e. the most deletions $k-1$. Restricting to divisors is necessary because $s$ must split evenly.

## Complexity

- **Time:** $O(n + n \cdot d)$ where $d$ is the number of divisors of $s$ in range (at most a few hundred for $s \le 10^6$) - one $O(n)$ DFS per candidate divisor.
- **Space:** $O(n)$ for the adjacency list and the recursion.

## Edge cases

- `n = 1`: no edges, the loop is empty, returns 0.
- A single component ($k = 1$) is always valid but deletes nothing, hence the loop stops at 2 and the fallback returns 0.
- Non-divisor $k$: skipped without a DFS.
- All values equal: $k = n$ works, every node is its own piece, answer $n-1$.
- A node value exceeding $t$: the DFS rejects immediately.
- Star-shaped trees: leaves complete first and each becomes its own piece.
