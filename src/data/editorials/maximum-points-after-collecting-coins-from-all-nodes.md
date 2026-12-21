You are given a tree rooted at node `0`, the coins at each node and an integer `k`. A node's coins may only be collected after its ancestors', and for each node you choose one of two ways: keep all coins and gain `coins[i] - k` points (possibly negative), or halve the coins and gain `floor(coins[i] / 2)` points, which also halves every coin value in the node's subtree. Maximize the total points.

The trap is deciding greedily per node: halving is sometimes better locally but hurts a rich subtree, and keeping all can be very negative. The decision at a node depends on how many times its ancestors have already halved its coins, and on nothing else.

## The key observation

Halving composes: after `j` ancestor halvings, the coins available at node `i` are `coins[i] >> j` (integer division by 2). Since `coins[i] <= 10^4 < 2^14`, after 14 halvings every value is 0 and further halvings change nothing. So the only state needed along a path is `j` in `[0, 14]`, and the subtree below a node is independent of the rest of the tree once `j` is fixed.

## Approach

Define `dfs(i, parent, j)` as the maximum points from the subtree of `i` when `i`'s coins have already been halved `j` times. If we keep all coins at `i`, we gain `(coins[i] >> j) - k` and children see the same `j`. If we halve, we gain `coins[i] >> (j + 1)` and children see `j + 1`. Take the maximum.

```text
dfs(i, parent, j):
    full = (coins[i] >> j) - k
    half = coins[i] >> (j + 1)
    for c in neighbors(i) where c != parent:
        full += dfs(c, i, j)
        if j < 14:
            half += dfs(c, i, j + 1)
    return max(full, half)

answer = dfs(0, -1, 0)
```

Memoizing on `(i, j)` makes each state run once. Correctness is by induction on subtree height: any collection strategy for the subtree either keeps all coins at `i` or halves them, and after that choice each child subtree is solved independently with the resulting `j`. The recurrence considers both choices, and each child term is optimal for its state, so the maximum is optimal. The cap at `j = 14` is safe because `coins[i] >> 14 = 0` for every allowed `coins[i]`, so `j = 14` and `j = 15` yield identical values.

## Complexity

- **Time:** $O(n \cdot 15)$ - at most 15 states per node, each doing work proportional to its degree.
- **Space:** $O(n \cdot 15)$ for the memo table plus $O(n)$ recursion depth.

## Edge cases

- `k = 0`: keeping all coins is always at least as good as halving.
- `coins[i] = 0`: the options gain `-k` or `0`, and the maximum picks correctly.
- A node with `coins[i] < k`: keeping may still be optimal if halving would deny points to a rich subtree.
- Chain-shaped trees: recursion depth reaches $10^5$, so an iterative order or a raised recursion limit matters in some languages.
- `j` reaching 14: the halving branch stops descending, exactly when more halvings stop mattering.
