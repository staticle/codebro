Pack items from `weights` into two bags with capacities `w1` and `w2`, where each item goes into at most one bag, maximizing the total packed weight. With `n <= 100`, weights up to `100`, and capacities up to `300`, the traps are greedy by weight and the single-knapsack reduction over capacity `w1 + w2`: an item too heavy for either bag is wasted even though the combined capacity could "hold" it - `[6]` with capacities `5` and `5` answers `0`, not `6`.

## Approach

- Define `f[j][k]` as the maximum total weight packable using bag capacities `j` and `k` over the items processed so far.
- For each item `x`, sweep `j` from `w1` down to `0` and `k` from `w2` down to `0`.
- At each cell, consider placing `x` in bag `1` when `x <= j`, via `f[j - x][k] + x`, and in bag `2` when `x <= k`, via `f[j][k - x] + x`; keep the maximum with the current `f[j][k]`.
- Return `f[w1][w2]`.

```text
f = (w1 + 1) x (w2 + 1) grid of zeros
for x in weights:
    for j from w1 down to 0:
        for k from w2 down to 0:
            if x <= j:
                f[j][k] = max(f[j][k], f[j - x][k] + x)
            if x <= k:
                f[j][k] = max(f[j][k], f[j][k - x] + x)
return f[w1][w2]
```

Each item offers exactly two placements, so the cell recurrence takes the max of the two transitions and the standard knapsack induction applies: `f[j][k]` after processing a prefix equals the best packing of that prefix within capacities `j` and `k`. The downward sweeps on both dimensions are what enforce 0/1 semantics simultaneously in both directions: when cell `(j, k)` is updated for item `x`, the reads `f[j - x][k]` (a smaller row, already passed in this descending sweep) and `f[j][k - x]` (a smaller column in the same row, not yet reached) both still hold the pre-item layer, so `x` can never be counted twice - once in each bag - within a single pass. Capacities are upper bounds, not targets, so the corner cell is the answer.

## Complexity

- **Time:** $O(n \cdot w1 \cdot w2)$, at most about $9 \times 10^6$ operations.
- **Space:** $O(w1 \cdot w2)$ for the table.

## Edge cases

- An item heavier than both capacities is never placed by either transition.
- Nothing fits anywhere: the table stays zero and the answer is `0`, as in `[5, 7]` with capacities `2` and `3`.
- An item exactly equal to a capacity: the `x <= j` test includes equality.
- Unequal capacities `w1 != w2`: the two dimensions are independent, no symmetry to exploit.
- Duplicate weights: each is still a separate item with its own two placements.
