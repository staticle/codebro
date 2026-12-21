Return the level order traversal from the bottom up: the deepest level first, the root's level last, while values inside each level stay left to right. At most 2000 nodes.

The naive trap is trying to walk from the leaves upward. There are no parent pointers, and a leaf-to-root traversal would have to be reconstructed from a top-down one anyway. A second trap is reversing the values inside each level - only the order of the levels flips, never the direction within one. The simplest correct approach is the ordinary top-down BFS plus a reversal at the collection point.

## Approach

1. If the root is null, return an empty list.
2. BFS as usual: snapshot `queue.size()` per level, pop that many nodes, append values, push children left then right.
3. Prepend each completed level to the answer - a linked list gives `O(1)` insertion at the front.
4. Alternatively append every level and reverse the outer list once at the end.

```text
ans = empty linked list
if root == null: return ans
q = [root]
while q not empty:
    level = []
    for _ in range(q.size()):
        node = q.pop_front()
        level.append(node.val)
        if node.left: q.push_back(node.left)
        if node.right: q.push_back(node.right)
    ans.add_first(level)
return ans
```

BFS produces levels `L0, L1, ..., Lh` in top-down order, each internally left to right, by the standard queue invariant (one level in the queue at a time, children pushed left before right). Prepending yields `Lh, ..., L1, L0` - exactly bottom-up - while leaving each level's internal order untouched. Both variants (prepend, or append then reverse) compute the same list.

## Complexity

- **Time:** `O(n)` - each node is processed once.
- **Space:** `O(w)` for the queue, where `w` is the maximum width, plus `O(n)` for the output. The linked-list prepend adds no extra asymptotic cost.

## Edge cases

- Empty tree: return an empty list.
- Single node: one level, identical top-down and bottom-up.
- Skewed tree: every level holds one node, so the result is the reverse of the node list.
- A wide deepest level: still a single inner list, just placed first.
