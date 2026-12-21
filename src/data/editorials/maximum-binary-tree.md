Build the tree defined recursively: the maximum of the current subarray is the root, the prefix to its left becomes the left subtree and the suffix to its right the right subtree. The trap is slicing the array at every call - it copies `O(n)` elements per node, `O(n^2)` extra work and memory - or losing the base case for an empty range. The reference passes index bounds instead and scans for the maximum in place.

## Approach

- `dfs(l, r)` works on the inclusive range `nums[l..r]`.
- If `l > r`, the range is empty: return null.
- Scan `i` from `l` to `r` for the index of the maximum value.
- Create the root with `nums[i]`.
- Set `left = dfs(l, i-1)` and `right = dfs(i+1, r)`.
- Start with `dfs(0, n-1)`.

```text
dfs(l, r):
    if l > r: return null
    i = l
    for j = l .. r:
        if nums[j] > nums[i]: i = j
    node = new Node(nums[i])
    node.left = dfs(l, i - 1)
    node.right = dfs(i + 1, r)
    return node
return dfs(0, n - 1)
```

The proof is by induction on the length of the range. The definition demands that the root be the maximum of the range, which the scan finds (values are unique, so the choice is unambiguous). The left child must be the maximum binary tree of the prefix and the right child that of the suffix, and the recursive calls return exactly those by the induction hypothesis. The empty-range base returns the required null child. Hence the returned tree satisfies the definition exactly. As a consequence, an in-order traversal visits the original array, and each value's parent is its nearest greater element.

## Complexity

- **Time:** `O(n^2)` worst case - a sorted array makes a skewed tree and the scans cost `n + (n-1) + ...`; a balanced split gives `O(n log n)`.
- **Space:** `O(n)` recursion depth in the worst case, plus `O(n)` for the returned tree.

## Edge cases

- Single element: the root is a leaf.
- Empty subarray: `l > r` returns null; omitting this base case recurses forever or indexes out of bounds.
- Strictly increasing input: every node has only a right child; strictly decreasing mirrors it.
- Distinct values are guaranteed, so a plain `>` scan is deterministic.
- `0` is a legal value, so initialize the maximum from the first element rather than from a sentinel like `-1`.
- `n <= 1000` keeps the quadratic worst case around `10^6` comparisons; a monotonic stack builds the same tree in `O(n)` if needed.
