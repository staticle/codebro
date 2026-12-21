Return every value that occurs most often in a binary search tree that may contain duplicates (left subtree $\le$ node, right subtree $\ge$ node). A hash map of frequencies solves it in $O(n)$ time but $O(n)$ space; the follow-up asks to avoid that, counting only the output and the implicit recursion stack. The naive in-order traversal that just compares each node with its parent is close, but it must also remember the best run seen so far and discard older modes when a longer run appears.

## Approach

An in-order traversal of a BST visits values in non-decreasing order, so all copies of a value are consecutive. That means frequencies can be measured with a handful of scalars:

- `prev` is the previously visited node, `cnt` the length of the current run of equal values, `mx` the longest run seen, and `res` the list of values achieving `mx`.
- Visit left, then handle the node: `cnt = cnt + 1` if `prev.val == node.val`, otherwise `cnt = 1`.
- If `cnt > mx`, a new maximum was found: replace `res` with just this value and set `mx = cnt`.
- If `cnt == mx`, append this value.
- Set `prev = node` and visit right.

```text
dfs(node):
    if node is null: return
    dfs(node.left)
    cnt = cnt + 1 if prev != null and prev.val == node.val else 1
    if cnt > mx:
        res = [node.val]
        mx = cnt
    else if cnt == mx:
        res.append(node.val)
    prev = node
    dfs(node.right)
```

By induction over the in-order sequence, after each node `cnt` is the length of the equal-value run ending at that node, `mx` is the maximum run length among all values seen so far, and `res` holds exactly the values whose run length equals `mx`. The induction step is the code above: extending a run increments `cnt`, a new value restarts it at one, and the two comparisons either reset the modes for a strictly longer run or add the current value on a tie. Because in-order is sorted, no value's copies are split across the traversal, so each run is measured exactly once. At the end `mx` is the global maximum frequency and `res` contains every value attaining it - the modes - in ascending order.

## Complexity

- **Time:** $O(n)$ - each node is visited once with constant work.
- **Space:** $O(h)$ for the recursion stack, where $h$ is the tree height (the follow-up does not count it), plus $O(1)$ scalars; the output can hold up to $O(n)$ modes.

## Edge cases

- One node: `cnt = mx = 1` and the answer is that value.
- All values equal: one run reaches the end and the answer is that single value.
- Two values with equal frequency: both are appended and `res` keeps them.
- A later value with higher frequency: `res` is replaced, dropping the earlier modes.
- Negative values: only equality and the BST ordering matter.
- A skewed tree: the recursion depth is $O(n)$; an explicit in-order stack would avoid that if it mattered.
