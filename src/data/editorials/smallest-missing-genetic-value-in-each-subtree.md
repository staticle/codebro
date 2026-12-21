For every node, report the smallest positive integer missing from its subtree's genetic values. `n` reaches `10^5`, and subtrees nest and overlap heavily - in a path-shaped tree each subtree is almost the entire tree - so computing a mex per subtree from scratch is quadratic. The naive trap is a DFS per node with a fresh set: it passes the samples and dies on a chain. The reference turns the nesting into an advantage.

## The key observation

Only subtrees containing the value 1 can answer above 1; every other subtree answers 1. The nodes whose subtree contains 1 are exactly the ancestors of the node holding 1 - one path to the root. Along that path subtrees are nested, so values can be collected incrementally, each node once, and the mex pointer only ever moves up.

## Approach

1. Build children lists from `parents`, fill `ans` with 1, and find `idx` with `nums[idx] == 1`. If there is none, return `ans`.
2. Keep `visited[]`, a `has[]` array of size `n + 2`, and a pointer `i = 2`.
3. Walk `node = idx` up to the root: DFS-collect the unvisited nodes of `node`'s subtree into `has`, advance `i` while `has[i]`, set `ans[node] = i`, then set `node = parents[node]`.

```text
n = len(nums)
ans = [1] * n
children = adjacency lists from parents
idx = index of 1 in nums, or -1
if idx == -1:
    return ans
visited = [False] * n
has = [False] * (n + 2)
i = 2
node = idx
while node != -1:
    collect(node)
    while has[i]:
        i += 1
    ans[node] = i
    node = parents[node]
return ans

collect(u):
    if visited[u]:
        return
    visited[u] = True
    if nums[u] < len(has):
        has[nums[u]] = True
    for v in children[u]:
        collect(v)
```

The pointer starts at 2 because every subtree on the path contains the node with value 1, so 1 is never missing there.

When the walk reaches `node`, `has` holds exactly the values of `subtree(node)`: each ancestor subtree contains the previous one, and `visited` prevents recounting. `i` is then the smallest integer at least 2 absent from `has`, which is the mex. Values at least `n + 2` are ignored safely, because `n` distinct values can fill at most `n` slots, so the mex never exceeds `n + 1`. Nodes off the path keep 1, correct because their subtree lacks 1.

## Complexity

- **Time:** `O(n)` - every node is collected once over the whole walk, and `i` advances at most `n` times.
- **Space:** `O(n)` for the children lists, `visited`, `has` and the recursion.

## Edge cases

- No node has value 1: every answer is 1.
- The root holds 1: its answer is the mex of the whole tree.
- A leaf holding 1: its own answer is 2.
- A chain tree: the recursion depth is `n`, so the reference's recursive DFS may need an explicit stack or a raised limit in some languages.
- Values larger than `n`: ignored, since they cannot affect a mex bounded by `n + 1`.
- `n = 2`: the walk handles the root and its single child.
- Descendants of a path node are never recomputed: their subtrees either lack 1 (answer 1) or are not on the path, which is why one upward walk replaces per-subtree work.
