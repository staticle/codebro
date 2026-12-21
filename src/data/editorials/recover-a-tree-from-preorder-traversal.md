The input is the serialized output of a preorder DFS: each node appears as `D` dashes (its depth) followed by its value, e.g. `1-2--3--4-5--6--7`. With up to 1000 nodes and values up to $10^9$, we must rebuild the tree. Splitting the string into tokens and recursing on depth is workable but easy to get wrong, and naive approaches that rescan the string for each node cost $O(n^2)$. The reference reconstructs the tree in a single left-to-right pass with a stack.

## Approach

The stack holds the path from the root to the most recently created node. For each node in the serialization:

1. Count consecutive dashes to get `depth`, then parse consecutive digits to get the value.
2. Pop from the stack until `stack.size() == depth`. The top is now the parent (depth `depth - 1`).
3. Attach the new node as the parent's left child if it has none, otherwise as its right child - a node with a single child always has it on the left.
4. Push the new node.
5. At the end, the root is the bottom of the stack (in the reference, the first element, or the last one remaining after popping everything).

```text
stack = []
i = 0
while i < len(traversal):
    depth = 0
    while traversal[i] == '-': depth += 1; i += 1
    value = 0
    while i < len and traversal[i] is digit:
        value = value * 10 + digit; i += 1
    node = new TreeNode(value)
    while len(stack) > depth: stack.pop()
    if stack not empty:
        parent = stack.top()
        if parent.left is null: parent.left = node
        else: parent.right = node
    stack.push(node)
return stack[0]
```

The invariant is that before each iteration the stack contains exactly the nodes on the path from the root to the last created node, in order of depth. A new node at depth `D` has its parent at depth `D - 1`, so popping down to `D` elements makes that parent the top. Preorder guarantees the parent was created earlier, and the "single child is left" guarantee makes the left-then-right attachment order correct. Pushing restores the invariant. Every node is attached exactly once, and the first node created is the root, so the returned tree is exactly the original.

## Complexity

- **Time:** $O(n)$ - every character is scanned once, and each node is pushed and popped at most once.
- **Space:** $O(n)$ for the stack, plus the tree itself; the stack is at most the tree height.

## Edge cases

- A single node (`"1"`): no dashes, no parent, and the stack's first element is the root.
- Multi-digit values (`"401"`, `"349"`): digits are accumulated until a dash or the end of the string.
- Left-only chains (`"1-2--3---4"`): each parent has an empty left slot, so every node attaches on the left.
- Large depths followed by shallow nodes: the pop loop discards the whole stale path.
- Values near $10^9$: they still fit in a 32-bit signed integer, but the accumulation must not stop at the first digit.
