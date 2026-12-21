A row of stones is consumed from the ends. On your turn you remove either the leftmost or rightmost stone and score the sum of what remains. Alice starts and maximizes the final score difference; Bob minimizes it. With $n$ up to 1000, a full minimax over all removal orders is exponential, but the naive trap is subtler: it is tempting to greedily take the end that leaves the larger remaining sum, which ignores that the opponent then faces that row. The reference instead memoizes the game on intervals.

## The key observation

After any sequence of removals, the remaining stones always form a contiguous interval $[i, j]$. The only state is that interval, giving $O(n^2)$ positions. Because the game is zero-sum, the value of a position can be written as the best achievable difference (current player minus opponent) from it: if you take the left stone you immediately score `sum(i+1..j)`, then the opponent secures their own best difference from `[i+1, j]`, so your net is `sum(i+1..j) - dfs(i+1, j)`. The right move is symmetric.

## Approach

Build prefix sums `s` with `s[0] = 0`, so the sum of `stones[i..j]` is `s[j+1] - s[i]`. Memoize `dfs(i, j)`: return `0` when `i > j` (no stones, no points), otherwise take the maximum of the two moves above and cache it. The answer is `dfs(0, n-1)`.

```text
s = prefix sums of stones, s[0] = 0
memo = {}
dfs(i, j):
    if i > j: return 0
    if (i, j) in memo: return memo[(i, j)]
    takeLeft  = (s[j+1] - s[i+1]) - dfs(i+1, j)
    takeRight = (s[j]   - s[i])   - dfs(i, j-1)
    memo[(i, j)] = max(takeLeft, takeRight)
    return memo[(i, j)]
return dfs(0, n-1)
```

## Correctness

Claim: `dfs(i, j)` is the value (difference in favor of the player to move) of the game on interval $[i, j]$ under optimal play. Proof by induction on the interval length. The base `i > j` is 0. For a nonempty interval, the player to move has exactly two legal moves. Taking the left stone yields `sum(i+1..j)` now, and then the opponent is the player to move on `[i+1, j]`, worth `dfs(i+1, j)` to them, hence the mover's net is the first expression; the right move is analogous. Since both players optimize the same difference and the induction hypothesis gives the exact continuation values, the maximum of the two is the exact value. The root call is the whole game.

## Complexity

- **Time:** $O(n^2)$ - there are $n(n+1)/2$ intervals, each solved in $O(1)$ with prefix sums.
- **Space:** $O(n^2)$ for the memo table, plus $O(n)$ recursion depth and the prefix array.

## Edge cases

- `n = 2`: the mover takes the smaller end and scores the other stone; the value is `max(stones)`.
- `i == j`: both moves leave an empty row, so the value is 0 and the last stone scores nothing.
- Equal end values: both branches are explored, and the memo returns the same result either way.
- Large stone values: sums stay well inside 32-bit range for these constraints, and the DP never multiplies.
- All stones identical: every end looks the same, and the recurrence still resolves the turn order correctly because it tracks whose move it is implicitly through alternating calls.
- Maximum `n = 1000`: about half a million memo entries and recursion depth up to 1000, so an iterative fill by increasing interval length is the safe alternative if the language's stack limit is tight.
