A shop has an hourly log of customer arrivals, `'Y'` for a customer and `'N'` for none. If it closes at hour `j` (`0 <= j <= n`), the penalty is the number of open hours without a customer plus the number of closed hours with a customer. Return the earliest hour that minimizes the penalty.

The naive trap is to recompute the penalty for every `j` by rescanning the string: $O(n^2)$, too slow for $n = 10^5$. A second trap is forgetting that `j = n` is a legal closing time - the shop may stay open for every hour.

## The key observation

Write the penalty as

$$\text{penalty}(j) = \#\{i < j : s_i = \text{'N'}\} + \#\{i \ge j : s_i = \text{'Y'}\}.$$

Moving the closing time from `j - 1` to `j` only changes the status of hour `j - 1`: it stops being open. If it was `'N'`, an open-with-no-customer hour disappears, so the penalty drops by one. If it was `'Y'`, a served customer becomes a missed one, so the penalty rises by one. Thus `penalty(j) = penalty(j - 1) + 1` for `'N'` and `penalty(j) = penalty(j - 1) - 1` for `'Y'`.

## Approach

The reference starts with the penalty at `j = 0`, which is simply the total number of `'Y'` characters (every customer is missed). It then sweeps `j` from `1` to `n`, applying the +/-1 update and recording `j` whenever the running penalty is strictly smaller than the best seen. Strict comparison is what keeps the earliest hour on ties.

```text
ans = 0
cost = number of 'Y' in customers
best = cost
for j = 1..n:
    if customers[j - 1] == 'N':
        cost += 1
    else:
        cost -= 1
    if cost < best:
        best = cost
        ans = j
return ans
```

The invariant is that after processing the first `j` characters, `cost` equals `penalty(j)`. It holds at `j = 0` by definition, and the induction step is the delta argument above. Since `best` always holds the minimum penalty over `0..j` and `ans` is only replaced on a strict improvement, the final `ans` is the earliest minimizer. Ties keep the earlier index by construction.

## Complexity

- **Time:** $O(n)$ - one count pass and one sweep over the string.
- **Space:** $O(1)$ - only the running cost, best cost, and answer.

## Edge cases

- All `'N'` - the penalty grows with `j`, so closing at hour `0` wins.
- All `'Y'` - the penalty falls to `0` at `j = n`, so the shop stays open.
- A single `'Y'` - returns `1`; a single `'N'` - returns `0`.
- Tied penalties, as in `"YYNY"` where hours `2` and `4` both cost `1` - the earlier hour `2` is returned.
- `j = n` is reachable because the loop runs through the full string.
- The string is guaranteed non-empty, and `j = 0` is always a candidate.
