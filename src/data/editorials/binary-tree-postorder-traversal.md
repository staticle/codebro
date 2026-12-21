Postorder visits a node after both of its subtrees: left subtree, right subtree, root. The reference solution is the recursive definition transcribed directly. The follow-up suggests an iterative version - typically a stack that visits root-right-left and then reverses the output, or two stacks - but the recursion is the clearest statement of the order and is what the reference implements.

## Approach

`dfs(node)` does three things in order:

1. If `node` is null, return - there is nothing to visit.
2. Recurse on `node.left`, then on `node.right`.
3. Append `node.val` to the answer.

The driver calls `dfs(root)` and returns the accumulated list.

```text
ans = []
dfs(node):
    if node is null: return
    dfs(node.left)
    dfs(node.right)
    ans.append(node.val)

dfs(root)
return ans
```

Because the append happens after both recursive calls, a node is recorded only once its entire subtree has been emitted. On `root = [1,null,2,3]` the right subtree of `1` is rooted at `2` with left child `3`: the visits are `3`, then `2`, then `1` - `[3,2,1]`.

An iterative version can visit in root-right-left order with a stack and then reverse the result, which yields postorder without tracking whether a node's children have been processed.

## Complexity

- **Time:** $O(n)$ - every node is visited exactly once.
- **Space:** $O(h)$ for the call stack, where $h$ is the tree height: $O(\log n)$ when balanced, $O(n)$ for a chain. The output list holds $n$ values.

## Edge cases

- Empty tree: `dfs(null)` returns immediately, giving `[]`.
- Single node: `[1]`.
- Left-only or right-only chains: the root is always last, and recursion depth equals the node count - fine for the $n \le 100$ constraint.
- Negative node values are appended unchanged; only order matters.
- A node with only one child: the missing side returns immediately, so the existing child is still processed before the parent.
- On `[1,2,3,4,5,null,8]` the order is `4,5,2,8,3,1` - children before parents, left before right, at every level.
