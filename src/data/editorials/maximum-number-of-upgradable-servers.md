Each data center is independent - money cannot move between them - so the problem reduces to one center: given `cnt` servers, upgrade cost `cost`, sale price `income`, and `cash` on hand, maximize the number upgraded. Simulating upgrades one at a time while money lasts is the trap: it ignores that selling servers funds upgrades, and it degenerates when the numbers are large. Binary searching the answer also works but is unnecessary; the optimum has a closed form.

## The key observation

Suppose `u` servers are upgraded and `s` are sold. Then `u + s <= cnt`, and the money constraint is `cash + s * income >= u * cost`. Since `income >= 1`, selling more never hurts, so an optimal plan sells every server it does not upgrade: `s = cnt - u`. Substituting gives

$$cash + (cnt - u) \cdot income \ge u \cdot cost \iff u \le \frac{cnt \cdot income + cash}{cost + income}.$$

Together with `u <= cnt`, the maximum is `min(cnt, floor((cnt * income + cash) / (cost + income)))`.

## Approach

Compute that expression for each center, using integer division for the floor, and append it to the answer.

```text
answer = []
for (cnt, cost, income, cash) in zip(count, upgrade, sell, money):
    answer.push(min(cnt, (cnt * income + cash) // (cost + income)))
return answer
```

The formula is both an upper bound and achievable. It is an upper bound because any feasible plan with `u` upgrades satisfies the derived inequality. It is achievable because selling `cnt - u` servers yields exactly the cash needed to upgrade `u` of the remaining ones, and the cap `cnt` covers the case where the budget allows upgrading every server. Because centers share no money, maximizing each independently maximizes the whole array.

## Complexity

- **Time:** `O(n)` - constant arithmetic per data center.
- **Space:** `O(1)` beyond the output array.

## Edge cases

- Not enough money for a single upgrade: the quotient floors to `0` (for example `cnt=1, cost=2, income=1, cash=1` gives `2 // 3 = 0`).
- Enough money to upgrade everything: the `min(cnt, ...)` cap returns `cnt`.
- A high sale price makes selling-then-upgrading profitable, which is why ignoring sales undercounts.
- Products like `cnt * income` reach $10^{10}$, so the arithmetic must be 64-bit in languages with fixed-width integers.
- `n = 1` is just the single-center case.
