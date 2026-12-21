Two players color a tree: red starts at a node of value `x`, blue at a node of value `y != x`, then they alternate expanding from their own colored nodes to uncolored neighbours. You are blue and choose `y` after seeing `x`. The tree has at most 100 nodes, but the naive trap is to simulate the game or search game states - the branching choices explode. The outcome depends on a single static size comparison.

## The key observation

Once `x` is red, deleting it splits the tree into three components: the left subtree of `x`, the right subtree of `x`, and everything else (the parent side), with sizes `l`, `r`, and `p = n - l - r - 1`. Every path between components passes through `x`, which stays red forever. So blue can never leave the component containing `y`, and red can never enter that component except through its root, the one node adjacent to `x`.

If blue picks the root of the largest component, red cannot enter it at all (its only entrance is already blue), so blue eventually colors the whole component: `max(l, r, p)` nodes. Blue wins iff that exceeds `n/2`, the rest belonging to red. Conversely, if every component has at most `n/2` nodes, blue is confined to one of them and finishes with at most `n/2` nodes, so blue cannot have more than red. Hence the answer is exactly `max(l, r, p) > n/2`.

## Approach

- Find the node with value `x` with a DFS over the tree.
- Count the sizes of its left and right subtrees.
- The parent side is `n - l - r - 1`.
- Return whether the largest of the three exceeds `n // 2`.

```text
xnode = find(root, x)
l = size(xnode.left)
r = size(xnode.right)
p = n - l - r - 1
return max(l, r, p) > n // 2
```

The three components partition all nodes other than `x`, so `l + r + p = n - 1`. Blue choosing the largest component's root guarantees blue gets that whole component while red is blocked from it. If no component is larger than half, blue's component is at most half and red wins. The comparison is strict because a tie is impossible: `n` is odd, so one side always has the majority.

## Complexity

- **Time:** `O(n)` - one DFS to locate `x`, one traversal to count subtrees.
- **Space:** `O(n)` worst case for the recursion stack on a skewed tree.

## Edge cases

- `x` at the root: the parent side is 0.
- `x` is a leaf: one of `l`/`r` is 0 and the parent side is large - often the winning component.
- `n = 1`: all three sizes are 0, returns `false`.
- Values are distinct, so locating `x` is unambiguous.
