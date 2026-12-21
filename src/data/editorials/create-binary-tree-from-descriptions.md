Given `descriptions`, where each row `[parent, child, isLeft]` states that one unique value is the left or right child of another, rebuild the binary tree and return its root. There can be up to 10^4 rows and node values up to 10^5, and the described tree is guaranteed valid. The naive trap is to trust the row order: rows are not sorted parents-first, so a child can be mentioned before its parent, and a value that only ever appears as a child (a leaf) never gets a node if you only create nodes for parents. Another trap is returning `descriptions[0][0]` as the root - it is just the first row's parent, not necessarily the root.

## The key observation

Every value mentioned anywhere needs exactly one node object, whether it appears as a parent or as a child. Once all rows have been applied, the root is simply the unique value that never appeared as a child - no traversal is needed to find it.

## Approach

- Keep a map from value to `TreeNode` and a set of values seen as children.
- For each row, create the parent node and the child node if they are not in the map yet, then attach the child on the left or right according to `isLeft`, and record the child in the set.
- Finally, scan the map and return the first node whose value is not in the child set.

```text
nodes = {}
children = {}
for (parent, child, isLeft) in descriptions:
    if parent not in nodes: nodes[parent] = TreeNode(parent)
    if child not in nodes: nodes[child] = TreeNode(child)
    if isLeft == 1: nodes[parent].left = nodes[child]
    else: nodes[parent].right = nodes[child]
    children.add(child)

for (value, node) in nodes:
    if value not in children:
        return node
```

The invariant is that after every row, the map holds exactly one node per value seen so far and every attached pointer matches a row already processed. Because values are unique and the tree is valid, each non-root value appears as a child exactly once and the root never does, so the final scan finds exactly one node - the root. Creating the child node before attaching it also means subtrees whose parent rows come later are never lost.

## Complexity

- **Time:** `O(d)` for `d` descriptions - each row does constant map and set work, and the final scan is over at most `d + 1` nodes.
- **Space:** `O(d)` for the nodes, the map and the child set.

## Edge cases

- A single description: the parent is the root with one child.
- A chain of all-left (or all-right) edges: the tree is a linked list and the root is still the only non-child.
- A value that is a child in one row and a parent in another: the same node object is reused, so its subtree stays attached.
- Large sparse values up to 10^5: a hash map handles them; an array of size 10^5 would also work but is unnecessary.
- The root can have any value - never assume it is the smallest or the first mentioned.
