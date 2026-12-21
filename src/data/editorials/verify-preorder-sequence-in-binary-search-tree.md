A preorder traversal of a binary search tree lists a node, then its entire left subtree (all values smaller), then its entire right subtree (all larger). Given an array of unique integers, decide whether it could be exactly such a traversal. The naive trap is rebuilding the tree recursively: finding each subtree's split point by scanning costs $O(n^2)$ in the worst case, and checking only parent-child pairs misses deeper violations.

## Approach

Keep a stack of ancestors and a lower bound `last`. Process the values in order:

- If `x < last`, return `false` immediately.
- While the stack is non-empty and its top is smaller than `x`, pop it into `last`.
- Push `x`.

The stack always holds a decreasing sequence: the chain of ancestors whose left subtree has not been closed yet. When `x` is smaller than the top, it can still be a left descendant, so it is pushed. When `x` is larger, the top's left subtree (and the top itself) is finished, and `x` must lie in its right subtree; popping updates `last` to the largest finished ancestor. Every later value in that right subtree must exceed it, which is exactly the check at the top of the loop.

```text
stack = []
last = -infinity
for x in preorder:
    if x < last:
        return false
    while stack is not empty and stack.top < x:
        last = stack.pop()
    stack.push(x)
return true
```

The invariant after each value is: the stack is the right spine of the part of the tree built so far, in decreasing order, and every unprocessed value must be greater than `last`. A value below `last` would have to sit in the left subtree of a node already completed, which would break the BST ordering, so rejecting it is correct. A value above the top closes ancestors exactly until the first one larger than it, which becomes its ancestor, so pushing it keeps the invariant. Every accepted prefix therefore corresponds to a valid partial BST, and the whole array is valid iff no value is ever rejected.

## Complexity

- **Time:** `O(n)` - each value is pushed once and popped at most once.
- **Space:** `O(n)` for the stack in the worst case (a strictly decreasing preorder). The follow-up's constant-space version reuses the input array as the stack with a write pointer.

## Edge cases

- One value: always `true`.
- Strictly decreasing input: `true`; it is a pure left chain.
- Strictly increasing input: `true`; it is a root with a right chain.
- `[5, 2, 6, 1, 3]`: `false`, because after `6` the bound `last` is `5` and `1 < 5`.
- `[5, 2, 1, 3, 6]`: `true`.
- Duplicates cannot occur by the constraints; with them, the check would need `x <= last`.
