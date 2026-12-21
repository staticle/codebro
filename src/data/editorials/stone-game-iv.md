Alice and Bob alternate removing a non-zero perfect square from a pile of `n` stones, Alice first, and whoever cannot move loses. We must decide whether the first player wins with optimal play, for `n` up to $10^5$. The naive trap is minimax over the game tree without memoization: the branching factor is about $\sqrt{n}$ and the depth can be `n`, so the tree is astronomically large. The state, however, is fully described by the pile size alone, so caching each pile size's outcome collapses the tree to `n` states.

## Approach

Define `dfs(i)` as true when the player to move from a pile of `i` stones wins. A pile of 0 (or less) has no legal move, so it is losing: return false. Otherwise try every square $j^2 \le i$: the move leaves `i - j*j` stones to the opponent, and it is winning if the opponent's resulting position is losing, that is `not dfs(i - j*j)`. The position is winning if any move works (`any(...)`), losing if none does. Cache results so each pile size is solved once; the number of squares to try for `i` is `isqrt(i)`.

```text
memo = {}
dfs(i):
    if i <= 0:
        return false
    if i in memo:
        return memo[i]
    k = isqrt(i)
    res = any(not dfs(i - j*j) for j in 1 .. k)
    memo[i] = res
    return res
return dfs(n)
```

The proof is by induction on `i`. For `i = 0` there is no move, so the position is losing and false is correct. For `i > 0`, every legal move leads to a strictly smaller pile, so by induction each recursive result is correct. The current player wins exactly when some move hands the opponent a losing position, which is precisely what `any(not dfs(i - j*j))` computes. Memoization returns the same already-proven value, so it changes nothing but the running time.

## Complexity

- **Time:** $O(n\sqrt{n})$ - at most `n` states, each trying up to $\sqrt{i}$ squares; for `n = 1e5` that is roughly $2 \times 10^7$ transitions.
- **Space:** $O(n)$ for the memo table, plus the recursion stack.

## Edge cases

- `n = 1`: Alice takes the single stone and wins (true).
- `n = 2`: Alice must take 1, Bob takes the last one (false).
- Perfect squares such as 4 or 9: Alice removes the whole pile immediately (true).
- The reference is recursive with caching, so the recursion depth can reach `n`; environments with a low recursion limit need an iterative DP or a raised limit.
- `n = 0` is outside the constraints but is handled as a losing position by the base case.
