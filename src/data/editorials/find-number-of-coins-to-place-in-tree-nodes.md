You are given an undirected tree rooted at 0 and a cost for every node. For each node, place 1 coin if its subtree has fewer than 3 nodes, otherwise place the maximum product of three distinct subtree cost values, or 0 if that product is negative. With `n` up to `2*10^4`, negative costs allowed and products reaching `10^12`, gathering every node's full subtree would cost `O(n^2)`.

## The key observation

The maximum product of three numbers from a multiset depends only on its extremes: it is either the product of the three largest values (the best all-positive case) or the product of the two smallest (most negative) values with the largest one (the best case when two negatives multiply to a positive). So a subtree can be summarized by its two smallest and three largest costs - five numbers - instead of its whole contents.

When subtrees merge, the union's two smallest values are among the children's two smallest, and its three largest are among the children's three largest. Trimming each returned list back to five therefore loses nothing a later product could need.

## Approach

DFS from node 0. Each call returns a sorted list containing the node's own cost plus the trimmed lists of its children. After sorting, if the list has at least 3 entries, set the node's answer to `max(a*b*c, x*y*c, 0)` where `a, b, c` are the three largest and `x, y` the two smallest. Then prune the list to its two smallest plus three largest and return it. Leaves keep their single cost, so subtrees of size 1 or 2 leave the default answer 1.

```text
dfs(u, parent):
    res = [cost[u]]
    for v in neighbors(u) where v != parent:
        res.extend(dfs(v, u))
    sort(res)
    if len(res) >= 3:
        ans[u] = max(res[-1]*res[-2]*res[-3],
                     res[0]*res[1]*res[-1],
                     0)
    if len(res) > 5:
        res = res[:2] + res[-3:]
    return res

ans = array of 1, length n
dfs(0, -1)
return ans
```

By induction on the subtree, the returned list holds the two smallest and three largest costs of that subtree (or the whole subtree when it has at most five nodes). The base case is a leaf. For an internal node every child contributes its extremes, so sorting the union exposes the true extremes, and the pruning argument shows they survive. Since the best triple product is always among those five values, the computed answer is the maximum product; clamping with 0 implements the negative-product rule, and the list has at least three entries exactly when the subtree does, so the default 1 is used precisely for small subtrees.

## Complexity

- **Time:** `O(n log n)` - each node sorts a list bounded by five entries per child plus one, and over the whole tree this is dominated by the node degrees.
- **Space:** `O(n)` for the adjacency list, the recursion stack (up to `n` on a path), and the answers.

## Edge cases

- Leaves and two-node subtrees: the answer stays 1.
- All costs negative: the three largest are the least negative, the product is negative, so 0 is placed.
- Exactly two negative nodes plus a positive one: the `x*y*c` term wins.
- One negative node: both candidate products are negative, so 0.
- Products reach `10^12`: use 64-bit arithmetic.
- A path-shaped tree makes the recursion `n` deep; an iterative DFS avoids stack limits.
