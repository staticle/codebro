You must return the median of the node values at a given level of a BST, where the root sits at level 0; for an even count return the upper median, and return -1 when the level has no nodes. The tree can hold 2 * 10^5 nodes and the requested level can exceed the tree's height. The naive route - gather the level with a BFS, sort it, index the middle - pays an unnecessary sort.

## The key observation

An in-order traversal of a BST visits values in non-decreasing order. If the traversal only records nodes whose depth equals the target level, the collected list is already sorted, because taking a subsequence of a sorted sequence keeps it sorted. No sorting step is needed at all.

## Approach

1. Run a recursive DFS carrying the current depth.
2. Visit left, record the node's value when the depth equals `level`, then visit right - in-order, so records come out sorted.
3. Return `nums[len(nums) / 2]`, or -1 when nothing was collected.

```text
nums = []
dfs(node, depth):
    if node == null: return
    dfs(node.left, depth + 1)
    if depth == level: nums.append(node.val)
    dfs(node.right, depth + 1)
dfs(root, 0)
return -1 if nums is empty else nums[len(nums) // 2]
```

The BST invariant (left subtree values less than the node, right subtree values greater) makes in-order output non-decreasing, which is the sortedness the median needs. Indexing at `len / 2` selects the upper median: for an odd count it is the exact middle, and for an even count it is the larger of the two middle elements, as required. A level deeper than the tree records nothing, leaving the list empty and producing -1. The traversal visits every node once and does no work proportional to the level count beyond appending, so the median extraction is free.

## Complexity

- **Time:** $O(m)$ where `m` is the number of nodes - one traversal, plus $O(1)$ for the median index.
- **Space:** $O(m)$ worst case for the recursion stack and the collected list.

## Edge cases

- Level beyond the tree height: -1 (example: `[2, 1]` with level 2).
- Level 0: the root alone, so its value is the median.
- A single node at the level: it is its own median.
- Even node count: the upper median is returned (example: level 1 of `[6, 3, 8]` gives 8).
- Deeply skewed trees: recursion depth reaches the node count, which can matter for stack limits in some languages.