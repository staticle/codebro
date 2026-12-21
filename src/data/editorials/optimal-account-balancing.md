Each transaction records that one person paid another a certain amount. We want the fewest transfers that settle all debts - after them, every person's net position must be zero. The transactions themselves are irrelevant except as a way to compute who owes what.

The naive trap is to replay the transactions backwards, or to greedily match any debtor with any creditor. Greedy matching settles the debts but not necessarily optimally: grouping people into independent zero-sum cycles can save transfers. For example, balances `+5, +5, -5, -5` settle with two transfers (two pairs) instead of three from a careless chain.

## The key observation

Only net balances matter. Give each person `balance = received - paid`; a positive balance means they are owed money. Any settlement is a set of transfers, and the graph whose vertices are the people with nonzero balances and whose edges are transfers splits into connected components. Transfers inside a component do not change its total, so every component must sum to zero.

A zero-sum component of `k` people needs at least `k - 1` transfers, since a connected graph on `k` vertices has at least `k - 1` edges. And `k - 1` always suffice: order the people and pass the running balance along a chain, zeroing one person per transfer. Therefore the minimum is `n - (maximum number of zero-sum groups the balances can be partitioned into)`.

## Approach

The reference solves that partition problem with subset DP over the nonzero balances:

- Accumulate balances from the transactions; keep only the nonzero ones (`m` of them, with `m <= 12`).
- `dp[0] = 0`, everything else infinity.
- For each mask whose balances sum to zero: seed `dp[mask] = popcount(mask) - 1` (one group), then for every proper submask `sub` relax `dp[mask] = min(dp[mask], dp[sub] + dp[mask ^ sub])`.
- Return `dp[(1 << m) - 1]`.

```text
balance[id] = 0
for (from, to, amount) in transactions:
    balance[from] -= amount
    balance[to] += amount
nums = nonzero balances
m = len(nums)
dp[0] = 0, dp[others] = infinity
for mask in 1 .. 2^m - 1:
    if sum(nums[j] for j in mask) != 0: continue
    dp[mask] = popcount(mask) - 1
    for each proper submask sub of mask:
        dp[mask] = min(dp[mask], dp[sub] + dp[mask ^ sub])
return dp[(1 << m) - 1]
```

Masks with nonzero sum stay at infinity and are never used as a part, because a component that cannot settle itself is not a valid group. The full mask is zero-sum since total net balance is zero.

Every partition of the balances into zero-sum groups is realizable with `sum(k_i - 1) = m - groups` transfers by the chain argument, so the DP (which maximizes the number of groups through optimal substructure over splits) gives an upper bound that is achievable. Conversely, any settlement induces a partition into zero-sum components with at least `m - groups` transfers, so nothing smaller is possible.

## Complexity

- **Time:** `O(3^m)` for enumerating all submasks (plus `O(m 2^m)` for the sums), with `m <= 12`.
- **Space:** `O(2^m)` for the DP table.

## Edge cases

- Everyone already even (`m = 0`): answer `0`.
- Two opposite balances: one transfer.
- Transactions forming a cycle (everyone paid and was paid equally): answer `0`.
- Duplicate balance values: treated as distinct people, which is correct.
- A person appearing many times: balances accumulate, so only the net matters.
