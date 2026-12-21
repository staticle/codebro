Preorder visits a node before its children: root, then the entire left subtree, then the entire right subtree. The reference solution is that definition transcribed directly - a depth-first search that records the current value and recurses left and right. The follow-up asks for an iterative version, which needs an explicit stack, but the recursive form is the clearest statement of the order and is what the reference implements.

## Approach

`dfs(node)` does three things in order:

1. If `node` is null, return - there is nothing to visit.
2. Append `node.val` to the answer.
3. Recurse on `node.left`, then on `node.right`.

The driver calls `dfs(root)` and returns the accumulated list.

```text
ans = []
dfs(node):
    if node is null: return
    ans.append(node.val)
    dfs(node.left)
    dfs(node.right)

dfs(root)
return ans
```

Because the append happens before the recursive calls, a node is recorded as soon as it is reached. Because the left call precedes the right, the whole left subtree is emitted before the right one. On `root = [1,null,2,3]` the visits are `1`, no left child, then the right subtree rooted at `2` with its left child `3` - `[1,2,3]`.

An iterative version of the same order uses an explicit stack: push the root, then repeatedly pop a node, record it, and push its right child before its left child so the left child is popped first. It visits exactly the same sequence with heap-allocated state instead of the call stack.

## Complexity

- **Time:** $O(n)$ - every node is visited exactly once.
- **Space:** $O(h)$ for the call stack, where $h$ is the tree height: $O(\log n)$ when balanced, $O(n)$ for a chain. The output list holds $n$ values.

## Edge cases

- Empty tree: `dfs(null)` returns immediately, giving `[]`.
- Single node: `[1]`.
- Left-only or right-only chains: the order is still correct, and recursion depth equals the node count - fine for the $n \le 100$ constraint.
- Negative node values are appended unchanged; only order matters.
- A node missing one child: the null side returns immediately, so the existing child is still emitted before the parent's sibling subtree.
