Piles sit in a row and are taken from the front: on a turn a player takes the first `X` piles with `1 <= X <= 2M`, then `M` becomes `max(M, X)`. `M` starts at 1, Alice moves first, and both play optimally. It is a zero-sum game over the state `(position, M)`, so greedy taking is not optimal - and since the total number of stones is fixed, maximizing Alice's share is the same as minimizing Bob's. With `n <= 100`, a memoized minimax is comfortable.

## Approach

- Build prefix sums `s`, so the stones remaining from index `i` are `s[n] - s[i]`.
- `dfs(i, m)`: the most stones the player to move can collect from piles `i..n-1` with parameter `m`.
- If `2m >= n - i`, the player can take everything: return `s[n] - s[i]`.
- Otherwise try every `x` in `1..2m`. Taking `x` leaves the opponent `dfs(i + x, max(m, x))`, and the mover gets the remainder: `s[n] - s[i] - dfs(i + x, max(m, x))`.
- Take the maximum over `x`, memoize on `(i, m)`, and return `dfs(0, 1)`.

```text
s = prefix sums of piles, s[0] = 0
memo = {}
dfs(i, m):
    if 2*m >= n - i: return s[n] - s[i]
    if (i, m) in memo: return memo[(i, m)]
    best = 0
    for x in 1 .. 2*m:
        best = max(best, s[n] - s[i] - dfs(i + x, max(m, x)))
    memo[(i, m)] = best
    return best
return dfs(0, 1)
```

`dfs(i, m)` is exactly the mover's optimum: the remaining total is fixed and every stone goes to one of the two players, so if the opponent can secure `dfs(i+x, ...)` after the move, the mover gets the rest. By induction on the number of remaining piles each recursive call is optimal, and maximizing over all legal `x` gives the mover's best choice. The base case is exact because `2m` covers the remaining piles. The recursion alternates players automatically - no separate turn flag is needed - and the value returned at `(0, 1)` is Alice's optimal total.

## Complexity

- **Time:** `O(n^3)` - `O(n^2)` states `(i, m)`, each trying up to `O(n)` moves.
- **Space:** `O(n^2)` for the memo, plus `O(n)` recursion depth.

## Edge cases

- `n = 1`: the base case takes the only pile.
- `M` grows beyond the remaining piles: the base case returns everything left.
- All piles equal: still needs minimax, though the outcome is deterministic.
- Large piles (`10^4`, `n = 100`): totals reach `10^6`, well within 32-bit.
- The memo key includes `m`, which can exceed the remaining count; clamping or an `(n+1)`-wide table is enough.
- Taking fewer than `2M` can be better - in the first example Alice takes 1 pile, not 2.
