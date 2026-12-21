There is a hidden threshold $f \in [0, n]$: an egg dropped above $f$ breaks, an egg dropped at or below $f$ survives. With exactly two eggs, return the minimum number of drops that guarantees determining $f$ in the worst case.

The naive trap is binary search. It is fast while eggs survive, but the first break leaves one egg, and with one egg you can no longer bisect - you have to test floors one by one from the bottom of the remaining range. A strategy must therefore balance two worst cases at once, which is a minimax problem rather than an ordinary search.

## The key observation

A useful way to see the trade-off is to count how many floors $k$ drops can handle with two eggs. Each extra drop can test a floor and, if the egg breaks, spend the remaining drops scanning the floors below it with the last egg: the total is $1 + 2 + \dots + k = k(k+1)/2$ floors. So the answer is the smallest $k$ with $k(k+1)/2 \ge n$. The reference does not use this closed formula; it computes the same value with a minimax DP, which generalizes more easily.

## Approach

Let `f[i]` be the minimum worst-case number of drops needed for `i` floors with two eggs, with `f[0] = 0`. For the first drop, choose a floor `j` between 1 and `i`:

1. If the egg breaks, one egg remains for the `j-1` floors below, and the only safe strategy is to test them bottom-up - worst case `j-1` more drops.
2. If it survives, both eggs remain for the `i-j` floors above - worst case `f[i-j]` more drops.

The drop at `j` costs one move, so the strategy's worst case is `1 + max(j-1, f[i-j])`; take the minimum over all `j`.

```text
f[0] = 0
for i in 1..n:
    f[i] = inf
    for j in 1..i:
        f[i] = min(f[i], 1 + max(j - 1, f[i - j]))
return f[n]
```

Every strategy has a first drop at some floor `j`, and its worst case is at least `1 + max` of the two branch costs, so the DP is a lower bound over all strategies; conversely, dropping at the `j` that minimizes the expression, then following the optimal sub-strategy for whichever branch occurs, achieves it. Induction on `i` shows `f[i]` equals the true optimum, since both branches are strictly shorter instances (`j-1 < i` and `i-j < i`). The break branch needs no DP because one egg can only scan linearly.

## Complexity

- **Time:** $O(n^2)$ - one state per floor count, one loop over possible first drops.
- **Space:** $O(n)$ for the table.

## Edge cases

- `n = 1`: the single drop from floor 1 distinguishes $f = 0$ from $f = 1$.
- `n = 2`: the answer is 2 - drop at floor 1 first.
- `n = 100`: $14 \cdot 15 / 2 = 105 \ge 100$, so the answer is 14.
- $f = 0$ and $f = n$ are both possible and must be distinguished; the DP's worst case covers them.
- The threshold is never assumed to be found at a break: surviving all floors is a valid outcome.
