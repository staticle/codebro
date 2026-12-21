Each transaction needs `money >= cost` up front and returns `cashback` afterwards. We need the smallest starting amount that survives **every** possible order - the worst order decides. With $10^5$ transactions, trying permutations is hopeless. The naive trap is simulating one sensible order (say, cheapest first): that gives the requirement for that order, not a guarantee over all orders.

## The key observation

Only transactions with `cost > cashback` destroy money; call their total loss $s = \sum \max(0, cost - cashback)$. Whatever the order, the balance ends at start $- s$, and at some point the accumulated losses are fully paid before the last loss returns its cashback. Two worst moments matter:

- if a losing transaction $i$ is last among the losers, just before it the balance is start $-(s - (cost_i - cashback_i))$, so we need start $\ge s + cashback_i$;
- if a non-losing transaction $i$ comes after all losers, we need start $- s \ge cost_i$, i.e. start $\ge s + cost_i$.

Both are start $\ge s + \min(cost_i, cashback_i)$, so the answer is $s + \max_i \min(cost_i, cashback_i)$.

## Approach

One pass computes `s`; a second pass takes the maximum of `s + min(cost, cashback)`.

```text
s = sum(max(0, cost - cashback) for [cost, cashback] in transactions)
answer = 0
for [cost, cashback] in transactions:
    answer = max(answer, s + min(cost, cashback))
return answer
```

Lower bound: for a losing `i`, order the other losers first (their losses total `s - loss_i`), then `i` - the balance before `i` is `start - (s - loss_i)` and must cover `cost_i`, giving start $\ge s + cashback_i$. For a non-losing `i`, put every loser first and then `i`: start $- s \ge cost_i$. Upper bound: run all losers first in any order, then the non-losers. Before a loser `j`, at most `s - loss_j` has been lost, and start $\ge s + cashback_j$ covers `cost_j = cashback_j + loss_j`; after the losers the balance is start $- s$, which covers every remaining `cost_i`. So the bound is both necessary and sufficient.

## Complexity

- **Time:** $O(n)$ - two passes.
- **Space:** $O(1)$ extra.

## Edge cases

- All transactions profitable (`cost <= cashback`): `s = 0`, the answer is the largest cost.
- One transaction: the answer is its cost.
- `cost == cashback`: counts as non-losing; the minimum is the shared value.
- Losing transaction with `cashback = 0`: contributes its full cost to `s`.
- Zero-cost transactions: a zero-cost profitable one needs nothing beyond `s`.
- Large values: the sum can reach $10^{14}$, so use 64-bit arithmetic.
