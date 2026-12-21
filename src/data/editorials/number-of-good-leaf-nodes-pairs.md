Count pairs of distinct leaves whose shortest path is at most `distance`. The tree has at most `2^10` nodes and `distance <= 10`. The naive trap is to collect all leaves and run a traversal between every pair - correct but wasteful, `O(L^2 * n)` - and it ignores the structure that makes the problem easy: for any pair of leaves, their path passes through their lowest common ancestor.

## The key observation

Fix a node `v`. A leaf in `v`'s left subtree and a leaf in `v`'s right subtree have a path through `v` of length `depth_left + depth_right`, where depth means distance from `v`. Every leaf pair has exactly one LCA, so if each node counts its cross pairs and recurses into both children, every pair is counted exactly once.

## Approach

1. `countPairs(root)`: if `root` is null return `0`; otherwise start the answer with `countPairs(left) + countPairs(right)`.
2. Collect leaf depths of the left subtree into `cnt1` and of the right into `cnt2` with a DFS that starts at depth `1` and prunes when the depth reaches `distance` (`cnt` has length `distance`, so valid indices are `0..distance-1`).
3. For every `i`, `j` in range, if `i + j <= distance`, add `cnt1[i] * cnt2[j]`.
4. Return the answer.

```text
count_pairs(node):
    if node is null: return 0
    ans = count_pairs(node.left) + count_pairs(node.right)
    cnt1 = zeros(distance)
    cnt2 = zeros(distance)
    collect(node.left,  cnt1, 1)
    collect(node.right, cnt2, 1)
    for i in 0..distance-1:
        for j in 0..distance-1:
            if i + j <= distance:
                ans += cnt1[i] * cnt2[j]
    return ans

collect(node, cnt, d):
    if node is null or d >= distance: return
    if node is a leaf: cnt[d] += 1; return
    collect(node.left,  cnt, d + 1)
    collect(node.right, cnt, d + 1)
```

`collect` records a leaf at its exact distance from `v` - one per edge - and the pruning is safe because both sides of a pair are at distance at least `1`: a leaf at depth `>= distance` could only pair with depth `0`, which cannot be another leaf in the opposite subtree, so `i + j >= distance + 1` anyway. The convolution therefore adds exactly the number of cross-subtree pairs within the limit, and by induction over the tree the recursive calls count all pairs inside each subtree. Each pair is counted at its unique LCA, so the total is exact.

## Complexity

- **Time:** `O(n * 2^distance + n * distance^2)` - each node's depth-limited DFS touches at most the ball of radius `distance` below it, and the convolution is `distance^2` per node; with `n <= 2^10` and `distance <= 10` this is tiny.
- **Space:** `O(h + distance)` - recursion depth is the tree height `h`, and the depth arrays plus DFS stack are `O(distance)`.

## Edge cases

- Fewer than two leaves: `0`.
- `distance = 1`: two leaves can never be that close; `0`.
- Sibling leaves: path length `2`, counted when `distance >= 2`.
- A chain-shaped tree: only the two end leaves can pair, possibly far apart.
- Single-node tree: `0` - a leaf needs a partner.
