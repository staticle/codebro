You start with `n` oranges (up to $2 \cdot 10^9$). Each day you may eat one orange, or - if the current count is divisible by 2 - eat half of them, or - if divisible by 3 - eat two thirds of them. Return the minimum number of days to reach zero.

The value range kills any DP over every count: $2 \cdot 10^9$ states, and a naive BFS over them is worse. The way in is to read the process backwards: to divide by 2 you must first make the count even, which costs exactly `n % 2` single-orange days, and then one more day for the halving. That gives a recurrence over at most two branches instead of three actions.

## The key observation

From `n`, the cheapest route to a halving is: eat `n % 2` oranges to reach the nearest even number, then halve. Total `n % 2 + 1` days to arrive at `n // 2`. Similarly `n % 3 + 1` days to arrive at `n // 3` via the nearest multiple of 3. Any extra single-orange days beyond the remainder are wasted: two extra singles before a halving can be replaced by one single after it, and three extra before a thirding by one after it, reaching the same count in no more days. So it is enough to consider these two moves.

## Approach

Memoize `dfs(n)`:

1. `n < 2` is the base case: `n` days (zero or one).
2. Otherwise return `1 + min(n % 2 + dfs(n // 2), n % 3 + dfs(n // 3))`.

```text
memo = {}
dfs(n):
    if n < 2: return n
    if n in memo: return memo[n]
    memo[n] = 1 + min(n % 2 + dfs(n // 2),
                     n % 3 + dfs(n // 3))
    return memo[n]
return dfs(n)
```

Each call reduces `n` by a factor of 2 or 3, so the arguments are always of the form `n // k` with `k = 2^a * 3^b`. There are only $O(\log^2 n)$ such values, which is why plain memoization is enough - a few hundred entries for $n = 2 \cdot 10^9$ - and no explicit table is needed.

By strong induction on `n`, `dfs(n)` is the minimum days. The base case is clear. For `n >= 2`, any plan either eats singles only (cost `n`, and the recurrence is never worse because `1 + min(...) <= 1 + 1 + n // 2 <= n` for `n >= 4`, with `n = 2, 3` checked directly), or it performs a halving or thirding after some singles. Normalizing the extra singles away, the first such division happens at `n - n % 2` or `n - n % 3`, costing `n % 2 + 1` or `n % 3 + 1`, and the rest of the plan is an optimal plan for `n // 2` or `n // 3` by induction. The recurrence takes the minimum over exactly these options.

## Complexity

- **Time:** $O(\log^2 n)$ - that many distinct states, with $O(1)$ work per state.
- **Space:** $O(\log^2 n)$ for the memo table, plus $O(\log n)$ recursion depth.

## Edge cases

- `n = 1`: returns 1.
- `n = 2`: one halving, returns 1.
- `n = 3`: returns 2 (eat two, then one).
- `n = 6`: halve to 3, third to 1, eat one: 3 days.
- Large `n`: recursion depth stays logarithmic, so no stack overflow.
