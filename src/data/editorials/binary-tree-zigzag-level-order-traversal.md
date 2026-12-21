Return node values grouped by depth like ordinary level order, but alternate the direction: the root's level left to right, the next right to left, then left to right again. At most 2000 nodes.

The naive trap is to zigzag the traversal itself - pushing children in alternating order or reversing the queue. That corrupts the next level's order, because the queue must stay left-to-right to know what "right to left" means one level later. The reliable split is: traverse normally, then reverse only the collected list for the levels that need it.

## Approach

1. Empty root: return an empty list.
2. Run the standard BFS, snapshotting `queue.size()` at the start of each level.
3. Keep a boolean `left_to_right`, initially true.
4. Collect the level left to right as usual; if the flag is false, reverse the level list.
5. Append it and flip the flag.

```text
ans = []
if root == null: return ans
q = [root]
left_to_right = true
while q not empty:
    level = []
    for _ in range(q.size()):
        node = q.pop_front()
        level.append(node.val)
        if node.left: q.push_back(node.left)
        if node.right: q.push_back(node.right)
    if not left_to_right: reverse(level)
    ans.append(level)
    left_to_right = not left_to_right
return ans
```

The BFS invariant gives each level in left-to-right order exactly as in plain level order: the queue holds one level at a time, and children are pushed left before right. Reversal is an involution and the flag toggles once per level, so level `d` is reversed iff `d` is odd - precisely the zigzag rule. Every value appears exactly once, in the required direction, and the queue order is never disturbed.

## Complexity

- **Time:** `O(n)` - each node is processed once, and reversals cost the level's length, which sums to `n` across all levels.
- **Space:** `O(w)` for the queue, where `w` is the maximum width, plus `O(n)` for the output.

## Edge cases

- Empty tree: empty list.
- Single node: `[[root.val]]`, never reversed.
- A perfect tree: every level is reversed exactly when its depth is odd.
- A level with one node: reversal is a no-op, as it should be.
