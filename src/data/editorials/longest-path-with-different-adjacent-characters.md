You get a tree rooted at 0 as a `parent` array, plus one character per node, and must find the longest path - between any two nodes, not necessarily through the root - on which adjacent characters differ. With `n` up to `10^5`, enumerating paths is impossible. The structural fact that saves us: in a rooted tree every path has a unique highest node and consists of at most two downward chains from it. A post-order DFS can therefore compute the best downward chain for each node and combine the two best child chains there, in one linear pass.

## Approach

Let `dfs(i)` return the length in edges of the longest valid downward chain starting at `i`. For each child `j`, the candidate chain is `x = dfs(j) + 1`. If `s[i] != s[j]`, that chain may extend the best chain seen so far among earlier children: the path through `i` using both has `best + x` edges, which updates the global answer, and then `best = max(best, x)`. Children whose character equals `s[i]` are skipped, because the edge itself is invalid. The answer counts nodes, so it is the best edge count plus one.

```text
children = lists built from parent[1..n-1]
ans = 0

dfs(i):
    best = 0
    for j in children[i]:
        x = dfs(j) + 1
        if s[i] != s[j]:
            ans = max(ans, best + x)
            best = max(best, x)
    return best

dfs(0)
return ans + 1
```

The invariant is that after `dfs(i)` returns, `best` is the longest valid chain from `i` downward, and `ans` is the longest valid path whose highest node is `i` or lies in the subtree below. Each child chain `x` is itself optimal by induction. Pairing it with the best previous branch considers the best path whose highest node is `i` and whose two branches are those children, in some order; a path can use at most two branches, so nothing better exists. Every path in the tree has exactly one highest node, so the maximum over all nodes is global. Finally, a path with `e` edges has `e + 1` nodes.

## Complexity

- **Time:** `O(n)` - each node and each child edge is processed once.
- **Space:** `O(n)` for the children lists and the recursion stack.

## Edge cases

- `n = 1`: no edges, answer 1.
- All characters equal: no edge is usable, answer 1.
- A star whose leaves all differ from the center: the two best leaves give 3.
- A chain with all adjacent characters different: the whole chain, `n`.
- A path-shaped tree is `10^5` deep; in languages with a low recursion limit the recursive DFS needs an explicit stack or a raised limit.
- `parent[0] = -1` is never used as a child index; children are built from `i = 1`.
