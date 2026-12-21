The placement rule is the same as in the easy version - fruits left to right, each into the leftmost free basket that fits - but now `n` is up to 10^5 and capacities up to 10^9, so the `O(n^2)` scan is far too slow. What we need is a structure that answers "leftmost unused basket with capacity at least `x`" quickly and supports deleting a basket.

## The key observation

A segment tree over baskets that stores the maximum capacity of each range answers that query by descending: at a node, if the left child's maximum is at least `x`, the leftmost feasible basket must be in the left child; otherwise it can only be in the right child. Using a basket is just a point update to `0`, which keeps the maxima correct on the way back up.

## Approach

- Build a max segment tree over `baskets`.
- For each fruit `x`, query from the root:
  - if the node's maximum is below `x`, there is no basket;
  - at a leaf, return its index;
  - if the left child's maximum is at least `x`, recurse left, else recurse right.
- If the query returns `-1`, count the fruit as unplaced; otherwise set that leaf to `0`.
- Return the unplaced count.

```text
tree = max segment tree over baskets

query(node, x):
    if tree[node] < x: return -1
    if node is a leaf: return node.index
    if tree[left] >= x: return query(left, x)
    return query(right, x)

unplaced = 0
for x in fruits:
    i = query(root, x)
    if i == -1:
        unplaced += 1
    else:
        update(i, 0)
return unplaced
```

At every node, if the left subtree contains an index with capacity at least `x` the descent goes left; the left subtree holds smaller indices than the right one, so the returned leaf is the leftmost valid basket. If it does not, no left index qualifies and going right is forced. Hence the query returns exactly the leftmost available basket that fits, or `-1`. The point update to `0` marks the basket used - capacities are positive, so `0` never fits a fruit - and recomputing maxima along the path preserves the structure for later queries. The simulation therefore follows the placement rule and counts exactly the fruits that cannot be placed.

## Complexity

- **Time:** `O(n log n)` - one query and at most one update per fruit.
- **Space:** `O(n)` for the segment tree.

## Edge cases

- `n = 1`.
- Capacity exactly equal to the fruit: it fits, since the comparison is `>=`.
- All baskets smaller than a fruit: it is unplaced.
- Used baskets become `0`, below every fruit quantity (`>= 1`).
- Duplicate capacities: the leftmost copy is consumed first.
- Many fruits larger than every basket.
