Count distinct houses of cards built from exactly `n` cards, where rows of triangles stack with each triangle resting on a horizontal card of the row below. Since $n \le 500$, the count is tiny and enumeration over row sizes is fine. The naive traps are geometric simulation, or forgetting that every card must be used - partial houses do not count.

## The key observation

A row with $m$ triangles needs $2m$ leaning cards plus $m-1$ horizontal cards between adjacent triangles: $3m - 1$ cards. Writing $m = k+1$ gives $3k+2$. Also, a row with $m$ triangles has only $m-1$ horizontal cards, so the row above can hold at most $m-1$ triangles: going from top to bottom, row sizes strictly increase.

## Approach

Enumerate houses top-down as strictly increasing row sizes. `dfs(n, k)` means `n` cards remain and the next row must contain at least $k+1$ triangles. A row with exactly $k+1$ triangles costs $x = 3k+2$ cards:

- if $x > n$: impossible, return 0;
- if $x == n$: this row uses the rest, return 1;
- otherwise either place a row of exactly $k+1$ triangles and recurse with $(n-x, k+1)$, or decide the row has more than $k+1$ and recurse with $(n, k+1)$.

Memoizing on $(n, k)$ collapses the exponential branching; the reference does that with `@cache` (or an `Integer[][]` table in Java).

```text
@cache
def dfs(n, k):
    x = 3 * k + 2          # cards for a row of k+1 triangles
    if x > n:
        return 0
    if x == n:
        return 1
    return dfs(n - x, k + 1) + dfs(n, k + 1)

return dfs(n, 0)
```

Correctness: every valid house has strictly increasing triangle counts from top to bottom, so it is generated exactly once - at each level $k$ either the next row has exactly $k+1$ triangles (first branch) or that size is skipped (second branch) - and its row costs sum to $n$. Conversely every base case with $x == n$ corresponds to a valid house. The memoized value therefore counts all houses exactly.

## Complexity

- **Time:** $O(n^2)$ - states $(n, k)$ with $k \le n/3$, each $O(1)$.
- **Space:** $O(n^2)$ for the memo table, $O(n)$ recursion depth.

## Edge cases

- `n = 2`: a single triangle, answer 1.
- `n = 4`: no house, answer 0 - a two-triangle row already costs 5.
- `n = 16`: answer 2.
- Small `n` where $x > n$ immediately: 0.
- No empty row is ever counted: the smallest row is one triangle costing 2, so `n = 1` and any leftover of 1 card yield 0.
- Equal triangle counts in two rows are impossible by the stacking rule, which is exactly what the increasing $k$ progression enforces.
