You are given the head of a singly linked list and the root of a binary tree. Return true when the list's values, read from `head`, appear along some downward path in the tree - a path that starts at any node and only ever moves to children - and false otherwise. The tree can hold up to 2500 nodes while the list holds up to 100, so the naive trap is expensive in two directions: checking only the root as a starting point misses paths that begin deeper, and when a value matches, committing to a single child is wrong because the tree may branch while the list cannot.

## The key observation

The list match is linear, but the tree is not: after matching one list node at some tree node, both children remain candidates for the next list node. Also, a failed match at one tree node says nothing about the others, so every tree node must be tried as a potential start.

## Approach

The reference solution separates the two concerns into two recursions:

- `isSubPath(head, root)` is the "try every start" walk. If `root` is null return false; otherwise attempt `dfs(head, root)`; if that attempt fails, recurse into `root.left` and `root.right` with the full list.
- `dfs(head, root)` is the match itself. If `head` is null the whole list matched, return true. If `root` is null or the values differ, return false. Otherwise advance both: `dfs(head.next, root.left) || dfs(head.next, root.right)`.

```text
isSubPath(head, root):
    if root is null: return false
    return dfs(head, root)
        or isSubPath(head, root.left)
        or isSubPath(head, root.right)

dfs(head, root):
    if head is null: return true
    if root is null or head.val != root.val: return false
    return dfs(head.next, root.left)
        or dfs(head.next, root.right)
```

Short-circuit `or` keeps the search from exploring the right branch when the left already matched, but correctness does not depend on the order.

The invariant of `dfs(head, root)` is: it returns true exactly when the remaining list starting at `head` matches some downward path starting at `root`. Base cases: an empty remainder matches trivially; a null tree node or a value mismatch cannot match. In the inductive step the first list value equals `root.val`, so any matching path must continue into one of `root`'s children with `head.next`, which is precisely the disjunction. `isSubPath` then returns true iff some tree node is a valid starting point, which is the definition of the list being a subpath. Because tree nodes are visited independently and `dfs` never mutates anything, overlapping attempts are safe.

## Complexity

- **Time:** `O(n * m)` where `n` is the number of tree nodes and `m` the list length. Each `dfs` state is a pair (tree node, list index), and for a fixed tree node and index there is at most one starting ancestor, so the attempts together do at most `n * m` work.
- **Space:** `O(h + m)` for the recursion stacks, `h` the tree height (`O(n)` worst case for a chain) plus at most `m` frames for the match.

## Edge cases

- The list is longer than the tree's deepest path: every `dfs` hits a null child and returns false.
- A one-node list matches if its value appears anywhere in the tree.
- Repeated values in both structures make many partial matches; branching must still try both children.
- A single tree node with a single list node compares once.
- The path may end at an internal node - it only needs to contain the list, not reach a leaf.
