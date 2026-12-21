A sorted singly linked list must become a height-balanced binary search tree: every node's left and right subtree heights differ by at most one. For sorted input, balance comes from making the middle element the root at every step. Up to 20,000 nodes.

The naive trap is fighting the linked list at every recursive call: walking to the middle with a linear scan each time, with pointer slicing and repeated scans, is easily `O(n^2)`. The reference sidesteps the linked structure entirely - copy the values into an array once, after which the middle is `(i + j) >> 1` in constant time.

## Approach

1. Walk the list from `head`, appending every value to `nums`.
2. Define `dfs(i, j)` over the inclusive range `nums[i..j]`:
   - `i > j` means an empty range - return null.
   - `mid = (i + j) >> 1` (floor division).
   - Build the left subtree from `dfs(i, mid - 1)`.
   - Build the right subtree from `dfs(mid + 1, j)`.
   - Return a node holding `nums[mid]` with both subtrees.
3. Answer `dfs(0, nums.length - 1)`.

```text
nums = []
for node = head; node != null; node = node.next:
    nums.append(node.val)

dfs(i, j):
    if i > j: return null
    mid = (i + j) >> 1
    left = dfs(i, mid - 1)
    right = dfs(mid + 1, j)
    return Node(nums[mid], left, right)

return dfs(0, len(nums) - 1)
```

Invariant: `dfs(i, j)` returns a height-balanced BST whose inorder traversal is exactly `nums[i..j]`. The middle element becomes the root; by induction the left call covers the smaller values in order and the right call the larger ones, so the BST property holds and the inorder walk equals the segment. The two sides have sizes `floor((j-i)/2)` and `ceil((j-i)/2)`, so their heights differ by at most one at every node - which is exactly height balance.

## Complexity

- **Time:** `O(n)` - one pass to copy, and each element becomes exactly one node.
- **Space:** `O(n)` for the values array, plus `O(log n)` recursion depth because the split is balanced. (A slow/fast-pointer version could avoid the array, at the cost of a much more delicate implementation.)

## Edge cases

- Empty list: `dfs(0, -1)` returns null.
- One node: a single leaf.
- Even length: the lower median is chosen (`(0 + 1) >> 1 == 0`); any near-middle split is still balanced.
- Negative values: ordering is handled by the sorted list, not by arithmetic on values.
