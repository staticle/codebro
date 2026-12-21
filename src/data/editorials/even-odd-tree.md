A binary tree is Even-Odd when even-indexed levels hold odd values in strictly increasing order and odd-indexed levels hold even values in strictly decreasing order, reading left to right. The naive traps are checking only parity, comparing nodes across different levels, or using recursion that loses the left-to-right order. A level-order traversal that remembers the previous value on the current level handles all conditions at once.

## Approach

- Run a BFS with a queue, starting from the root at level 0.
- Track a boolean `even` for the level parity, starting `true`.
- Before scanning a level, set `prev` to a sentinel: `0` on even levels (values are at least 1) and `1000001` on odd levels (values are at most `10^6`).
- For each node in the level: on an even level require `val` odd and `val > prev`; on an odd level require `val` even and `val < prev`. Then set `prev = val` and enqueue the children.
- Toggle `even` after the level; return `true` if every level passes.

```text
even = true
q = [root]
while q is not empty:
    prev = 0 if even else 1000001
    for each node in q (current level, left to right):
        if even and (node.val mod 2 == 0 or prev >= node.val):
            return false
        if not even and (node.val mod 2 == 1 or prev <= node.val):
            return false
        prev = node.val
        enqueue node.left and node.right if present
    even = not even
return true
```

BFS processes each level completely, left to right, before the next, so `prev` is always the value immediately preceding the current node on the same level. The sentinels lie outside `[1, 10^6]`, so the first node of a level always satisfies the ordering half and only its parity is checked. The two conditions in the loop are exactly the definition's requirements - odd and strictly increasing on even levels, even and strictly decreasing on odd levels - so a tree is accepted if and only if every level obeys its rule. Strictness is enforced by the `>=` and `<=` rejections, which also catch equal neighbors.

## Complexity

- **Time:** `O(N)` - each node is visited once.
- **Space:** `O(W)` for the queue, where `W` is the maximum level width, at most `O(N)`.

## Edge cases

- A single node: accepted only if its value is odd.
- An even value on an even level, or an odd value on an odd level, is rejected immediately.
- Two equal adjacent values on a level violate strictness.
- Missing children are simply not enqueued.
- The sentinel bounds rely on the stated value range; `0` and `1000001` are outside it.
