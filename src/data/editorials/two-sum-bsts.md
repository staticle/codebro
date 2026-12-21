Given the roots of two binary search trees, `root1` and `root2`, and an integer `target`, return true exactly when some node value in the first tree plus some node value in the second equals `target`. Each tree holds at most 5000 nodes, so there are up to 25 million value pairs. Comparing every pair is the naive trap, and even the slightly smarter version - walk the first tree and search the second for each node - is `O(n·m)` in the worst case when both trees are skewed. Both attempts ignore the ordering the BSTs already provide.

## Approach

An inorder traversal of a BST emits its values in sorted order, so flatten each tree into its own sorted array. The problem then becomes two-sum on two sorted arrays, which two pointers solve without hashing: start `i` at the smallest value of the first array and `j` at the largest of the second.

- Inorder traverse `root1` into `nums1` and `root2` into `nums2`.
- Set `i = 0` and `j = len(nums2) - 1`.
- While `i < len(nums1)` and `j >= 0`, let `x = nums1[i] + nums2[j]`.
- If `x == target`, return true; if `x < target`, increment `i`; otherwise decrement `j`.
- If the pointers run out, return false.

```text
nums1 = inorder(root1)
nums2 = inorder(root2)
i = 0
j = len(nums2) - 1
while i < len(nums1) and j >= 0:
    x = nums1[i] + nums2[j]
    if x == target: return true
    if x < target: i += 1
    else: j -= 1
return false
```

The loop maintains an invariant: if a pair summing to the target exists, one exists among `nums1[i..]` and `nums2[..j]`. Initially that is every pair. When `x < target`, `nums1[i]` combined with any remaining value of `nums2` is at most `x`, since all of them are `<= nums2[j]`, so it can never reach the target and `i` may be discarded. Symmetrically, when `x > target`, `nums2[j]` is too large for every remaining value of `nums1`, so `j` may be discarded. Each step removes only values that cannot participate in a solution, so if any pair works the loop finds it; returning false means the ranges became empty with no pair.

## Complexity

- **Time:** `O(n + m)` - two traversals plus one linear two-pointer pass.
- **Space:** `O(n + m)` for the collected arrays, plus `O(h1 + h2)` for the traversal stacks.

## Edge cases

- Single-node trees: the answer is just whether the two values sum to the target.
- Negative values: the arrays remain sorted, and the pointer argument never assumes positivity.
- Equal values in the two trees: a pair may use the same number twice, for example `2 + 2`.
- Large magnitudes: a sum can reach $2 \cdot 10^9$, close to the 32-bit limit, so the C reference widens to `long long` before adding.
- No valid pair: the pointers cross and the function returns false.
