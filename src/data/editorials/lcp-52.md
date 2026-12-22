A binary search tree holds up to $10^5$ nodes with distinct values, and up to $10^5$ operations paint every node whose value lies in `[x, y]` either red (`type 1`) or blue (`type 0`). Only the final color of each node matters. Walking the operations forward and touching every node in each range is $O(nm)$ - $10^{10}$ in the worst case. The useful observation is that a node's final color is decided by the last operation that covers it, so the operations are easier to read backwards.

## The key observation

Process the operations from last to first while maintaining the set of node values whose final color is still undecided. An operation `[t, x, y]` now claims every remaining value in `[x, y]`: no later operation touches them, so their final color is this operation's color. Once claimed, a value is removed forever. Values never claimed end blue, the initial color, and contribute nothing.

Because the values are distinct, an ordered set is enough; the BST property itself is not needed beyond gathering the values.

## Approach

- DFS the tree and insert every node value into a sorted set.
- Iterate `ops` in reverse.
- For each `[t, x, y]`, find the smallest remaining value `>= x`; while it exists and is `<= y`, erase it and add `t` to the answer.

```text
values = sorted set of all node values
ans = 0
for [t, x, y] in reverse(ops):
    v = smallest value in values that is >= x
    while v != none and v <= y:
        remove v from values
        ans += t
        v = smallest value in values that is >= x
return ans
```

Before reverse step `i`, `values` is exactly the set of nodes not covered by any operation after `i`. A value removed during step `i` is covered by operation `i` and by nothing later, hence operation `i` determines its final color; adding `t` counts it exactly when that color is red. A value still present after the loop was never covered, stayed blue, and is correctly excluded. Each value is removed once, so nothing is double-counted.

## Complexity

- **Time:** `O((n + m) log n)` - one ordered lookup per operation plus one removal per node.
- **Space:** `O(n)` for the ordered set.

## Edge cases

- A later blue operation must shadow an earlier red one: reverse order plus removal handles it, and blue adds `0`.
- `x == y`: at most one node is claimed.
- Nodes outside every range: remain blue, not counted.
- All nodes claimed by red ranges: the answer is the node count.
- Values up to `10^9`: only ordering matters, so no coordinate compression is needed.
- A single-node tree: the answer is `0` or `1`.
