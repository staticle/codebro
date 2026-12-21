$x$ and $y$ are at most $10^4$, and the allowed moves are $-1$, $+1$, and division by 5 or 11 when divisible. The goal is to reach exactly $y$, and the trap is greed: dividing only when possible is not optimal, because incrementing to the next multiple first can be cheaper - from 9, one increment gives 10, then dividing by 5 and decrementing reaches 1 in 3 moves total, while decrementing to 5 first takes 5 moves.

## The key observation

If $x \le y$ the answer is simply $y - x$: any division makes $x$ smaller and would have to be undone by increments. Otherwise, consider the first division in an optimal sequence, by $d \in \{5, 11\}$, taken at some multiple of $d$. Just before it, only $\pm 1$ moves happened, so reaching the nearest multiple below costs $x \bmod d$ and the nearest above costs $d - x \bmod d$; any farther multiple is dominated, because moving one extra step costs one and that step can be spent after the division instead. This yields the recurrence

$$dfs(x) = \min\begin{cases} x - y \\ x \bmod 5 + 1 + dfs(\lfloor x/5 \rfloor) \\ 5 - x \bmod 5 + 1 + dfs(\lfloor x/5 \rfloor + 1) \\ x \bmod 11 + 1 + dfs(\lfloor x/11 \rfloor) \\ 11 - x \bmod 11 + 1 + dfs(\lfloor x/11 \rfloor + 1) \end{cases}$$

memoized over $x$.

## Approach

The reference is a memoized depth-first search implementing exactly that recurrence, with `@cache` in Python and hash maps in Java/C++. The term $x - y$ covers never dividing (just decrement); the four other terms cover the first division being by 5 or 11, reached from below or above.

```text
dfs(x):
    if x <= y: return y - x
    if x in memo: return memo[x]
    ans = x - y
    ans = min(ans, x % 5  + 1 + dfs(x // 5))
    ans = min(ans, 5 - x % 5 + 1 + dfs(x // 5 + 1))
    ans = min(ans, x % 11 + 1 + dfs(x // 11))
    ans = min(ans, 11 - x % 11 + 1 + dfs(x // 11 + 1))
    memo[x] = ans
    return ans

return dfs(x)
```

Every optimal sequence for $x > y$ either has no division - costing at least $x-y$, attained by decrementing - or has a first division by $d$ at some multiple $m$. The $\pm 1$ prefix costs $|x - m|$, and the nearest multiple in each direction suffices by the dominance argument above; after the division the remainder is exactly the subproblem. Taking the minimum over all these first choices is therefore exact, and memoization is safe because `dfs` depends only on `x`.

## Complexity

- **Time:** $O(x)$ - each call divides by 5 or 11 (possibly after rounding up), so reachable values are bounded by the original $x$, and each state does constant work.
- **Space:** $O(x)$ for the memo table and recursion stack.

## Edge cases

- $x = y$: 0.
- $x < y$: $y - x$, no divisions.
- Exact divisibility: $x \bmod d = 0$ makes the "from below" branch $1 + dfs(x/d)$ and the "from above" branch $d + 1 + \ldots$.
- $x = 26, y = 1$: decrement to 25, divide by 5 twice - 3.
- $x = 54, y = 2$: increment to 55, divide by 11, divide by 5, increment - 4.
- $x = 25, y = 30$: since $y \ge x$ the shortcut returns 5 immediately.
- $x = 10^4$: a small state space.
