A binary tree on `n <= 10^5` nodes is given as a `parents` array, and removing a node turns the tree into one component per child below it plus - unless the node is the root - the rest of the tree above it. The score of a node is the product of those component sizes, and we only need how many nodes attain the maximum. The trap is computing each node's score by walking its components: on a path that is quadratic. Every component is either a subtree or the complement of one, so a single post-order pass over subtree sizes answers all scores in constant time per node.

## The key observation

Let `dfs(i)` return the size of the subtree rooted at `i`. After removing `i`, the components are exactly the child subtrees, whose sizes the recursion already knows, and, when `i` is not the root, the `n - cnt` nodes outside its subtree. The score is their product - at most three factors in a binary tree. Products reach roughly `(n/3)^3 ~ 3.7 * 10^13` for `n = 10^5`, so fixed-width languages need 64-bit integers.

## Approach

- Build an adjacency list: for every `i >= 1`, append `i` to the children of `parents[i]`; `parents[0] = -1` is skipped.
- Run `dfs(0, -1)`. Start `cnt = score = 1` for the node itself, then for each child `j != fa` recurse to get its subtree size `t`, multiply it into `score` and add it to `cnt`.
- When `n - cnt > 0`, multiply `score` by `n - cnt`; the root's complement is empty and must not contribute a factor of zero.
- Compare `score` with the running maximum `mx`: a larger score resets the count `ans` to 1, an equal score increments it.
- Return `ans` after the traversal.

```text
dfs(i, fa):
    cnt = 1, score = 1
    for j in g[i] with j != fa:
        t = dfs(j, i)
        cnt += t
        score *= t
    if n - cnt > 0: score *= n - cnt
    if score > mx: mx = score, ans = 1
    else if score == mx: ans += 1
    return cnt

g = adjacency built from parents
mx = ans = 0
dfs(0, -1)
return ans
```

By induction on the tree, `dfs(i)` returns the true subtree size: it is one plus the sizes of all children, each correct by the induction hypothesis. The components left after deleting `i` are exactly the children's subtrees and the outside of `i`'s subtree, so the product is exactly the score; the `n - cnt > 0` guard only drops the empty complement at the root. Every node's exact score is therefore compared against the maximum once, and ties are counted. Each node is entered once, so the traversal is linear.

## Complexity

- **Time:** `O(n)` - each node and each parent-child edge is processed once.
- **Space:** `O(n)` for the adjacency list and the recursion stack, which is `O(n)` deep on a path.

## Edge cases

- `n = 2`: the root scores `1` and the leaf scores `1`, so both are counted.
- The root has no complement; multiplying by `n - cnt = 0` would wrongly zero its score.
- On a path the recursion depth reaches `n`, so very deep lists may need an iterative version.
- Equal maximum scores are counted with `ans += 1`, never overwritten.
- Scores exceed 32-bit range; use `long` or `int64`.
- Nothing relies on the tree being binary, so the same code handles general trees.
