You have an $m \times n$ grid with at most five rows and five columns, and up to six introverts and six extroverts to place in it - or to leave out. An introvert contributes a base of 120 but loses 30 for every orthogonal neighbor, while an extrovert contributes 40 and gains 20 per neighbor. The score is the sum over people, and the naive trap is enumerating placements: choosing cells and types for up to twelve people out of twenty-five is astronomically large, and even per-cell backtracking explodes. The structure that saves us is that happiness is a sum of local terms over adjacent cells - a base value per occupied cell plus a fixed pair contribution for each shared edge.

## The key observation

The pair contribution depends only on the two types: $h = \begin{bmatrix}0&0&0\\0&-60&-10\\0&-10&40\end{bmatrix}$ indexed by (empty, introvert, extrovert). Two introverts cost $30+30=60$; an introvert next to an extrovert nets $-30+20=-10$; two extroverts gain 40. Because the grid is filled row by row and only vertically adjacent rows interact, the entire state of a row is a string over $\{0,1,2\}$ of length $n$ - at most $3^5 = 243$ profiles.

## Approach

1. Enumerate every profile in base 3, decoding digit $j$ as the occupant of column $j$.
2. Precompute `f[mask]`: base happiness (120 per introvert, 40 per extrovert) plus horizontal pair contributions $h[x][\text{left}]$ for each adjacent pair in the row.
3. Precompute `g[pre][cur]`: the sum of vertical pair contributions between corresponding columns of two consecutive rows.
4. Define `dfs(i, pre, ic, ec)`: the best happiness for rows $i$ to $m-1$ when row $i-1$ had profile `pre` and `ic`/`ec` people remain. Try every profile `cur` whose introvert and extrovert counts fit the remaining budget, and take the maximum of `f[cur] + g[pre][cur] + dfs(i+1, cur, ...)`.
5. Base cases: no rows left, or nobody left to place, return 0. Memoize on the four parameters.

```text
dfs(i, pre, ic, ec):
    if i == m or (ic == 0 and ec == 0): return 0
    best = 0
    for cur in all profiles:
        if intro[cur] <= ic and extro[cur] <= ec:
            best = max(best, f[cur] + g[pre][cur]
                       + dfs(i+1, cur, ic-intro[cur], ec-extro[cur]))
    return best
return dfs(0, empty, introvertsCount, extrovertsCount)
```

Every placement is exactly a sequence of row profiles, and its total happiness decomposes into within-row terms (captured by `f`) and between-consecutive-rows terms (captured by `g`), with no interaction spanning more than two rows. Inducting on the number of remaining rows: `dfs(i, pre, ic, ec)` considers every feasible next profile, adds precisely the happiness that profile contributes together with `pre`, and recurses optimally. The base cases cover a completed grid and an exhausted supply of people, and the empty profile represents an empty row, so placements that use fewer than all available people are included.

## Complexity

- **Time:** with $M = 3^n \le 243$, there are $O(m M (I+1)(E+1))$ memoized states, each trying $M$ profiles: $O(m M^2 I E)$; precomputing `g` costs $O(M^2 n)$.
- **Space:** $O(m M I E)$ for the memo table plus $O(M^2)$ for `g`.

## Edge cases

- No people to place: the recursion returns 0 immediately.
- A single row: only `f` matters, since `g[empty][cur]` is 0.
- Leaving people out is allowed, not compulsory - the empty profile and the base case handle it.
- `n = 1`: profiles are just 0, 1, 2, so `g` reduces to $h$.
- Introvert next to extrovert is a net loss (-10), so clustering extroverts and isolating introverts is sometimes optimal - the DP considers every such arrangement.
