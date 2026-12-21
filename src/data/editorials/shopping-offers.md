Given per-item prices, bulk offers (a bundle of items at one price) and a needs vector, buy exactly the requested items as cheaply as possible. Offers may be reused, but buying extra items is forbidden even if it would be cheaper. With at most six item types and each need at most ten, the needs state space is at most $11^6 \approx 1.8$ million - small enough to explore exhaustively with memoization. The naive traps are greedily taking the best-looking offer (a cheap offer now can leave an awkward remainder) and searching offer sequences without remembering states, which explodes exponentially.

## Approach

Encode the remaining needs as a base-16 number, four bits per item (a digit is at most 10, so it fits). Define `dfs(state)` as the minimum cost to satisfy that state exactly:

- Baseline: buy everything at individual prices, `sum(price[i] * digit_i)`.
- For each offer, check componentwise whether it fits the current digits. If it does, subtract it digit by digit and consider `offerPrice + dfs(remainder)`.

The answer is the minimum over the baseline and every fitting offer. Memoize each state: the optimal future cost depends only on what is still needed, not on how we got there. In the encoding, a digit is `(state >> (4*j)) & 0xF` and subtraction is `next -= offer[j] << (4*j)`.

```text
bits = 4
state = OR over j of needs[j] << (bits * j)
memo = {}
dfs(cur):
    if cur in memo: return memo[cur]
    best = sum over j of price[j] * digit(cur, j)
    for offer in special:
        nxt = cur
        for j in 0 .. n-1:
            if digit(cur, j) < offer[j]: break
            nxt -= offer[j] << (bits * j)
        else:
            best = min(best, offer[n] + dfs(nxt))
    memo[cur] = best
    return best
return dfs(state)
```

Let $F(state)$ be the true minimum cost for exactly that state. The baseline is a valid plan, so it is an upper bound. Every non-baseline optimal plan uses some offer first; that offer must fit (no overshooting), and after paying for it the rest is an optimal plan for the remainder by definition of $F$. Conversely every candidate is feasible. Taking the minimum over all first choices therefore equals $F(state)$, and memoization returns the same value because $F$ depends only on the state. Four bits per item is injective for digits 0..10, so distinct need vectors are distinct states.

## Complexity

- **Time:** $O(S \cdot m \cdot n)$ where $S = \prod(needs_i+1) \le 11^6$, $m$ is the number of offers and $n$ the number of item types - each state tries every offer item by item.
- **Space:** $O(S)$ for the memo, plus recursion depth at most $\sum needs_i \le 60$.

Only reachable states are actually visited, so the practical cost is usually far below the bound.

## Edge cases

- No offer helps: the baseline is returned.
- An offer with more items than needed: rejected by the fit check, never bought.
- Reusing the same offer: allowed, and the recursion can choose it again.
- `needs` already all zero: the answer is 0.
- Zero-price or dominated offers: harmless, they just never beat the baseline.
- A cheap offer that forces overshooting: correctly not taken.
- Duplicate offers: no effect beyond extra work.
