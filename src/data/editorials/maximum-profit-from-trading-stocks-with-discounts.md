Employees form a tree rooted at the CEO. Each employee may buy one stock today at `present[i]` and sell it tomorrow at `future[i]`, and if the direct boss buys, the employee's price halves (rounded down). We must maximize profit within a budget. Trying all buyer subsets is exponential, and greedy fails: buying a stock that loses money can still pay off by unlocking discounts for children.

## The key observation

The only thing a subtree needs to know about the outside world is whether the parent bought - it changes just the node's own price, by a factor of two. That suggests a tree knapsack `f[j][p]`: the best profit in a subtree with spend at most j, given `p` in {0, 1} for "parent bought".

## Approach

- `dfs(u)` first merges all child tables into `nxt[j][b]` - a knapsack over the children where `b` is u's own buy decision, passed down to every child (all children see the same discount flag).
- Then it decides u's purchase. With incoming flag p, u's cost is `present[u] // (p + 1)`. Either u does not buy, taking `nxt[j][0]` (children see no discount), or it buys and gets `nxt[j - cost][1] + future[u] - cost` when `j >= cost`.
- The root has no parent, so the answer is `dfs(1)[budget][0]`.

```text
dfs(u):
    nxt = zeros(budget+1, 2)
    for v in children(u):
        fv = dfs(v)
        for j from budget down to 0:
            for jv in 0..j:
                for b in (0, 1):
                    nxt[j][b] = max(nxt[j][b], nxt[j-jv][b] + fv[jv][b])
    f = zeros(budget+1, 2)
    for j in 0..budget:
        for p in (0, 1):
            cost = present[u] // (p + 1)
            if j >= cost:
                f[j][p] = max(nxt[j][0], nxt[j-cost][1] + future[u] - cost)
            else:
                f[j][p] = nxt[j][0]
    return f

return dfs(1)[budget][0]
```

By induction on the subtree, `f[j][p]` is the maximum profit with spend ≤ j given the parent's decision p: `nxt` is a standard knapsack over disjoint child subtrees, so it captures every budget split between them, and the final loop exhausts both of u's decisions, charging the correct price and adding the correct sale. Every purchase decision appears in exactly one branch, so the maximum at the root is the global optimum.

## Complexity

- **Time:** `O(n * budget^2)` - each child merge costs `O(budget^2)` and each node does one `O(budget)` decision pass.
- **Space:** `O(n * budget)` worst case for the tables kept along the recursion, plus `O(n)` for the tree.

## Edge cases

- Budget 0: no stock is affordable, answer 0.
- No profitable stock: buying nothing is allowed, so the answer is 0, never negative.
- Odd `present`: the discount is floored, `present // 2`.
- Loss-leader purchase: the DP may buy a negative-profit stock to halve children's prices; taking the max covers both branches.
- Single employee: no children, just the buy/not-buy decision at the root.
