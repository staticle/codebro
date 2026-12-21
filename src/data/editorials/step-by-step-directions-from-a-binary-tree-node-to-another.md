Values are unique, so the tree has exactly one simple path between `startValue` and `destValue`. That path goes up from the start to the lowest common ancestor (LCA) of the two nodes, then down to the destination. A naive search from the start can wander into the whole tree, and rebuilding a root-to-node path for every candidate is wasteful; with `n` up to `10^5`, the useful structure is the single turn at the LCA.

## The key observation

The LCA is the only node where the direction changes from upward (`U`) to downward (`L` or `R`). From the LCA to the start every edge is traversed upward, and from the LCA to the destination every edge is traversed downward. Therefore, if `pathToStart` is the downward path from the LCA to the start and `pathToDest` is the downward path from the LCA to the destination, the answer is `U` repeated `len(pathToStart)` times, followed by `pathToDest`.

## Approach

The reference solution is recursive. `lca(node, p, q)` returns `node` immediately when it is null or matches either target. Otherwise it searches both children; if both return a non-null node, the targets lie on different sides and the current node is the LCA. If only one side returns a node, that node is the answer.

A second helper, `dfs(node, target, path)`, searches from the LCA and builds the path. Before descending left it appends `L`; before descending right it changes the last character to `R`; if a branch fails, it pops the character. Reaching the target returns true and leaves exactly the successful path in the string.

```text
lca(node, p, q):
    if node is null or node.val is p or q: return node
    left = lca(node.left, p, q)
    right = lca(node.right, p, q)
    if left is not null and right is not null: return node
    return left if left is not null else right

findPath(node, target, path):
    if node is null: return false
    if node.val == target: return true
    path.push("L")
    if findPath(node.left, target, path): return true
    path[last] = "R"
    if findPath(node.right, target, path): return true
    path.pop()
    return false

joint = lca(root, startValue, destValue)
pathToStart = ""
pathToDest = ""
findPath(joint, startValue, pathToStart)
findPath(joint, destValue, pathToDest)
return "U" * length(pathToStart) + pathToDest
```

The path invariant is that while `findPath` is on the stack, `path` holds exactly the directions from `joint` to the current node. A failed child is undone before trying the sibling, so the string never contains a direction from a rejected branch. The LCA is on the unique simple path, and both constructed paths are simple, so their concatenation is the shortest route.

## Complexity

- **Time:** `O(n)` - the LCA search and the two path searches each visit at most every node once.
- **Space:** `O(h)` for recursion and the path strings, where `h` is the tree height, plus the `O(n)` output. A skewed tree gives `h = n`.

## Edge cases

- The start is an ancestor of the destination: `pathToStart` is empty, so the answer contains no `U`.
- The destination is an ancestor of the start: `pathToDest` is empty, so the answer is only `U` characters.
- Siblings under the LCA: the start contributes `U`, and the destination contributes its `L`/`R` direction.
- A completely skewed tree: recursion depth reaches `n`, but the logic is unchanged.
- Values are unique and the nodes differ, so the LCA and both searches always find an unambiguous target.
