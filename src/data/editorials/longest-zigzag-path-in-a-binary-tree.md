A zigzag path in a binary tree starts at any node, picks a direction, moves to that child, then alternates direction at every step. Its length is the number of nodes visited minus one, so a single node has length 0. Return the longest zigzag path in a tree of up to `5 * 10^4` nodes. The naive trap is to start a fresh downward walk at every node in both directions: on a path-like tree that is `O(n^2)`. Another trap is tracking only one running length and losing the information that the next step must reverse direction.

## The key observation

For each node, the only useful state is two numbers: `l`, the longest zigzag path ending at this node whose last move was left, and `r`, the same with last move right. Moving left from a node can only extend a path that last went right, so the left child receives `l = r + 1` and `r = 0` (two lefts in a row are not a zigzag). Symmetrically the right child receives `r = l + 1` and `l = 0`. One DFS can propagate both values, and every zigzag path ends at some node, so the answer is the maximum over all visited nodes.

## Approach

The reference solution is a single recursive DFS with the two lengths as parameters:

- `dfs(root, l, r)`: if `root` is null return; update the global answer with `max(l, r)`; recurse left with `(r + 1, 0)`; recurse right with `(0, l + 1)`.
- Start with `dfs(root, 0, 0)` and return the answer.

```text
ans = 0

dfs(node, l, r):
    if node is null: return
    ans = max(ans, l, r)
    dfs(node.left,  r + 1, 0)
    dfs(node.right, 0, l + 1)

dfs(root, 0, 0)
return ans
```

The invariant is that when `dfs(v, l, r)` is entered, `l` and `r` are the lengths of the longest alternating paths ending at `v` whose last steps were left and right respectively (0 if none). At the root no step exists yet, so `(0, 0)` is correct. For the left child, a path ending there with a left step either starts there (length 1, covered by `r + 1` when `r = 0`) or extends a path ending at `v` with a right step, gaining one edge; no other predecessor is possible, and `r` is maximal, so `r + 1` is maximal. The right-entry value resets to 0 because the last step is left. The symmetric argument holds for the right child. By induction the invariant holds everywhere, and taking the maximum over every node covers every zigzag path, since each has a unique endpoint.

## Complexity

- **Time:** `O(n)` - each node is visited once with constant work.
- **Space:** `O(h)` for the recursion stack, `h` the height; `O(n)` in the worst case (a chain), `O(log n)` when balanced.

## Edge cases

- A single node: `max(0, 0) = 0`.
- A left-only chain: every step resets one direction, so the answer is 1 for at least two nodes.
- Alternating paths that pass through the root are handled because the state flows down from it.
- Nodes with one child simply propagate one direction.
- The answer counts edges, not nodes - updating with `max(l, r)` matches that definition.
