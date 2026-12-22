Players take one or two leftmost elements, and the sum taken decides who moves next: a multiple of 3 passes the turn, anything else keeps it. Each player maximizes their own score, and we return Alice minus Bob. With $n$ up to $10^5$, exploring both choices per state without memoization is exponential, and tracking both players' running scores doubles the state unnecessarily.

## The key observation

The total sum is fixed, so maximizing your own score is the same as maximizing your score minus the opponent's. Define `dfs(i)` as the best value of (player to move) minus (other player) from the suffix starting at `i`. If a move takes a chunk worth `s` and the turn passes, the opponent becomes the player to move in the remaining suffix, so the difference is `s - dfs(i + len)`. If the turn stays, it is `s + dfs(i + len)`. Only the position `i` matters, not who is playing, because the function is always from the mover's perspective.

## Approach

Memoize `dfs`. At each position try taking one element, and taking two when available, evaluate the two cases with the sign rule above, and keep the maximum.

```text
dfs(i):
    if i >= n: return 0
    x = nums[i]
    best = x - dfs(i+1) if x mod 3 == 0 else x + dfs(i+1)
    if i+1 < n:
        s = x + nums[i+1]
        cand = s - dfs(i+2) if s mod 3 == 0 else s + dfs(i+2)
        best = max(best, cand)
    return best
return dfs(0)
```

By induction on the suffix length, `dfs(i)` is the optimal difference for the subgame. Every legal move leads to one of the recursive states, and the sign correctly flips the perspective when the turn changes. Taking the maximum over moves models optimal play, and `dfs(0)` is Alice minus Bob because Alice moves first.

## Complexity

- **Time:** `O(n)` - `n` memoized states with at most two transitions each.
- **Space:** `O(n)` for the memo table and recursion stack.

## Edge cases

- `n = 1`: the only move is one element; the answer is its value.
- One element remaining: taking two is skipped.
- All elements multiples of 3: the turn passes every move, so play effectively alternates.
- Large values: sums need 64-bit integers (or an unbounded integer type).
