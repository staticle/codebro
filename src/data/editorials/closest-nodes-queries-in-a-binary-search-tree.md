For each query `x`, report `[floor, ceil]` among the values stored in a BST: the largest value `<= x` and the smallest value `>= x`, or `-1` where no such value exists. With up to `10^5` nodes and `10^5` queries, walking the tree per query is `10^10` steps - the naive trap. The BST ordering is the lever: one inorder traversal produces all values in sorted order, and every query becomes a pair of binary searches.

## Approach

- Run an inorder DFS (left, node, right) and collect the values into `nums`; for a BST this list is strictly increasing.
- For each query `x`, binary search `nums`:
  - `lo = lower_bound(x)`, the first index with `nums[lo] >= x`; the ceiling is `nums[lo]`, or `-1` if `lo` is past the end.
  - `hi = upper_bound(x)`, the first index with `nums[hi] > x`; the floor is `nums[hi-1]`, or `-1` if `hi == 0`.
- Append `[floor, ceiling]`.

```text
nums = inorder(root)
ans = []
for x in queries:
    lo = first index with nums[lo] >= x
    hi = first index with nums[hi] > x
    floor   = nums[hi - 1] if hi > 0 else -1
    ceiling = nums[lo]     if lo < len(nums) else -1
    ans.append([floor, ceiling])
return ans
```

Inorder traversal of a BST visits values in increasing order, so `nums` contains exactly the tree's values, sorted. For a query `x`, `lo` points at the smallest value `>= x` and `hi` at the first value `> x`, so the element before `hi` is the largest value `<= x`. If no value is `>= x`, `lo` is out of range and the ceiling is `-1`; if no value is `<= x`, `hi == 0` and the floor is `-1`. Exact matches need no special case: both bounds then sit around the same value, and both answers are `x`. The reference implementations express these two searches with `binarySearch`/`partition_point`, adjusting negative return values to the insertion point.

## Complexity

- **Time:** `O(nodes + queries * log nodes)` - one traversal plus one binary search pair per query.
- **Space:** `O(nodes)` for the sorted values, plus the recursion depth of the inorder.

## Edge cases

- Query smaller than every value: `[-1, smallest]`.
- Query larger than every value: `[largest, -1]`.
- Query equal to a stored value: `[x, x]`.
- Query between two values: `[predecessor, successor]`.
- A skewed tree can be `10^5` deep; an iterative inorder avoids stack overflow.
- Values and queries are at most `10^6`, so the `x + 1` upper-bound trick is safe here, but a direct `upper_bound` avoids the issue entirely.
