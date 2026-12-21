The tree is perfect: node `i` has children `2i` and `2i + 1`, and `cost[i-1]` is the cost of node `i`. We may increment any node's cost any number of times, and want the cheapest way to make every root-to-leaf path sum equal. The constraint that matters is that an increment on a shared ancestor raises *all* paths through it at once, so fixing paths one by one at the leaves is wasteful. The naive trap is to compute every root-to-leaf sum, take the maximum, and bump each deficient leaf - that costs one increment per leaf per unit, while bumping a common ancestor costs one for the whole subtree.

## The key observation

Equalize siblings bottom-up. Once a subtree's internal paths are already equal, every leaf path in it has a single common sum, call it the subtree's *height value*. For a node with left value `L` and right value `R`, every path through it is `cost[node] + L` or `cost[node] + R`, so the two groups differ by `|L - R|` regardless of the node's own cost. Raising every path of the smaller subtree by that difference is necessary - each path there must gain exactly `|L - R|` - and one increment at the smaller child's root achieves all of them at cost `|L - R|`. Afterwards the node's height value is `cost[node] + max(L, R)`.

## Approach

Process internal nodes in decreasing index order, `i` from `n >> 1` down to `1`. This is a post-order because children have larger indices than their parent, so both children are already equalized when `i` is handled. For each `i`, let `l = 2i` and `r = 2i + 1`:

```text
ans = 0
for i from n >> 1 down to 1:
    l = 2 * i
    r = 2 * i + 1
    ans += |cost[l-1] - cost[r-1]|
    cost[i-1] += max(cost[l-1], cost[r-1])
return ans
```

Leaves are never touched: a leaf's height value is simply its own cost, which is already the sum of its only path.

The invariant, by induction on subtree height, is that after `i` is processed, `cost[i-1]` holds the common root-to-leaf sum of subtree `i` (original costs plus all increments applied inside it), and `ans` has absorbed the minimum increments needed to make that subtree's paths equal. Leaves satisfy it trivially. For an internal node, the children satisfy it by induction, so all left paths end at `L` and all right paths at `R`. Any valid solution must raise every path of the smaller side by `|L - R|`; an increment raises at most the paths through its node, so at least `|L - R|` increments are required, and incrementing the child root attains the bound. Adding `max(L, R)` to the node's own cost yields `cost[node] + max(L, R)`, the new common sum. At the root, `ans` is therefore the global minimum and every leaf path equals `cost[0]`.

## Complexity

- **Time:** $O(n)$ - each internal node is processed once.
- **Space:** $O(1)$ extra - the work reuses the input `cost` array.

## Edge cases

- `n = 1`: no internal nodes, `ans = 0` - a single path is trivially equal to itself.
- `n = 3`: the two leaves are compared and equalized.
- Sibling values already equal: the difference is 0 and nothing is added.
- Deep trees: decreasing index order is still post-order because `2i > i`.
- Large costs: the running answer can exceed a single node's cost; use a wide integer type (the reference's languages all do, and Python's int is unbounded).
