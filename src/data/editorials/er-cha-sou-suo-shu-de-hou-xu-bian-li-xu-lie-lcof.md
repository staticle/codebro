Given an array of distinct integers (length up to 1000), decide whether it is the postorder traversal of some binary search tree. Postorder is left, right, root, so the last element is the root and every left-subtree value must be below it while every right-subtree value is above it. The trap is checking only the root split, or slicing subarrays at every recursion and paying for the copies.

## Approach

An explicit stack of index ranges `(l, r)`, each still to be validated.

1. Pop `(l, r)`; if `l >= r`, the range is empty or a single node - valid, continue.
2. `v = postorder[r]` is the root.
3. Advance `i` from `l` while `postorder[i] < v`; that prefix is the left subtree.
4. Every element from `i` to `r - 1` must be greater than `v`; a single smaller one means the right-subtree region contains a left value, so return false.
5. Push `(i, r - 1)` (right) and `(l, i - 1)` (left).

```text
stk = [(0, len(postorder) - 1)]
while stk not empty:
    l, r = stk.pop()
    if l >= r: continue
    v = postorder[r]
    i = l
    while i < r and postorder[i] < v: i += 1
    for j in i .. r - 1:
        if postorder[j] < v: return false
    stk.push((i, r - 1))
    stk.push((l, i - 1))
return true
```

For a genuine BST postorder, the left subtree occupies a contiguous prefix of the range (all values below the root), followed by the right subtree (all above it): the split index found by scanning is exactly that boundary, and the check rejects a left value leaking into the right region. Each subrange must satisfy the same property recursively. Conversely, if every range splits cleanly, build the tree with root `postorder[r]` and the two subranges as its children; the inequalities at every node make it a BST, and its postorder is the given array. Empty and single-element ranges are trivially valid.

## Complexity

- **Time:** `O(n^2)` worst case - a chain-shaped tree rescans ranges of size n, n-1, ...; `O(n log n)` when balanced.
- **Space:** `O(n)` for the stack of ranges.

## Edge cases

- Empty array: returns true.
- Single element: returns true.
- Sorted increasing array: valid (root is the maximum, left chain).
- Sorted decreasing array: valid (root is the minimum, right chain).
- `[1,6,3,2,5]`: returns false - 3 sits in the right region of root 5.
- Duplicate values are excluded by assumption; the strict comparisons rely on it.
