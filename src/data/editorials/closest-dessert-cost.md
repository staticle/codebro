You must pick exactly one base, then any multiset of toppings where each type appears 0, 1, or 2 times, and land as close to `target` as possible - ties go to the cheaper dessert. With `m <= 10` topping types there are only `3^m` topping combinations (59,049 at worst), so exhaustive enumeration is the right shape. The trap is greed: taking the topping that improves the cost at each step fails because a locally worse partial sum can enable a better final total.

## Approach

Run a DFS per base. The state is the current cost and the index of the next topping type. At each type, branch on taking it 0, 1, or 2 times (`cost + count * toppingCosts[j]`), then recurse on the next type. At every node, compare the cost with the best seen so far using the pair `(abs(cost - target), cost)` - the second component implements the "lower cost wins a tie" rule - and then stop if the cost already exceeds `target` or the types are exhausted.

Pruning above `target` is safe: every further topping only increases the cost, which only increases the distance and cannot win the tie-break. The comparison happens before the prune, so an over-target cost is still recorded as a candidate.

```text
best = infinity
dfs(cost, j):
    if (|cost - target|, cost) < (|best - target|, best): best = cost
    if cost > target or j == m: return
    for c in 0..2:
        dfs(cost + c * toppingCosts[j], j + 1)
for base in baseCosts:
    dfs(base, 0)
return best
```

The recursion tree has one leaf per (base, topping-count vector), so every legal dessert is examined and no illegal one is - counts are restricted to 0, 1, 2. `best` is updated with the lexicographic comparison `(distance, cost)`, which is exactly the requested ordering, so the final value is the closest cost, and the cheapest among equally close ones. Pruned nodes have descendants that are strictly larger and therefore strictly farther from the target and worse on the tie-break as well, so pruning loses nothing.

## Complexity

- **Time:** `O(n * 3^m)` - `n` bases times at most `3^m` topping combinations (roughly 590,000 visits at the limits).
- **Space:** `O(m)` recursion depth beyond the input.

## Edge cases

- A base alone is optimal: the DFS records it at depth 0 before adding any topping.
- Several bases reach the same cost: the comparison keeps the same value, and the tie-break is unaffected.
- All bases exceed `target`: each is recorded, then pruned; the smallest base wins.
- A topping combination hits `target` exactly: distance 0 is recorded and can never be beaten.
- `m = 1`: three choices per base.
