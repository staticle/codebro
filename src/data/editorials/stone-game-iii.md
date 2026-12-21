Two players alternately take 1, 2 or 3 stones from the front of a row; both maximize their own total, and we report who wins or whether it is a tie. Stone values can be negative, which is the constraint that breaks the obvious heuristics - "always take the best prefix" or "take as many stones as possible" are both wrong, because a negative stone is sometimes worth dumping on the opponent and sometimes unavoidable. The naive trap is a full minimax over `(index, Alice score, Bob score)`, which is exponential in the number of stones; the row structure means the only state that matters is the starting index.

## The key observation

Track the score difference instead of two scores. Let `f(i)` be the best possible value of `(current player's score - opponent's score)` from the suffix starting at `i`, with both playing optimally. If the current player takes `k` stones, the immediate gain is `s = stoneValue[i] + ... + stoneValue[i+k-1]`, and afterwards the opponent is the "current player" of the rest, worth `f(i+k)` to them. So the move is worth `s - f(i+k)` to us, and we take the maximum over the legal `k`.

## Approach

- Define `dfs(i) = 0` when `i >= n` (no stones left).
- For `i < n`, sweep `j` from `i` to `min(i+2, n-1)`, accumulating `s`, and take `ans = max(ans, s - dfs(j+1))`.
- Memoize each `dfs(i)`; it is queried from several earlier positions, and without the cache the same suffix would be recomputed exponentially often.
- Evaluate `dfs(0)`: positive means Alice, negative means Bob, zero means a tie.

```text
memo = {}
dfs(i):
    if i >= n: return 0
    if i in memo: return memo[i]
    ans = -infinity; s = 0
    for j in i..min(i+2, n-1):
        s += stoneValue[j]
        ans = max(ans, s - dfs(j+1))
    memo[i] = ans
    return ans

d = dfs(0)
return "Alice" if d > 0 else ("Bob" if d < 0 else "Tie")
```

By induction on `i` from `n` downward, `f(i)` is the optimal score difference from position `i`. The base `f(n) = 0` is exact - the game is over. For the step, every legal first move takes some prefix of length `k` and leaves the opponent at `i+k`; by induction the opponent can secure difference `f(i+k)` for themselves, so our difference after that move is exactly `s - f(i+k)`. The current player chooses the move maximizing this, which is what the loop computes. Since the game is zero-sum, the sign of `f(0)` tells the outcome: positive, Alice's score exceeds Bob's; negative, Bob's; zero, equal scores.

## Complexity

- **Time:** `O(n)` - each index is evaluated once and tries at most three moves.
- **Space:** `O(n)` for the memo table, plus `O(n)` worst-case recursion depth in the reference implementation; an iterative bottom-up version removes the stack but not the table.

## Edge cases

- Single stone: `f(0)` is its value, so positive means Alice, negative Bob, zero tie.
- All zeros: every difference is 0, returns `"Tie"`.
- Negative values (example 2): the optimal move can be to take three stones and hand the opponent a worse position, not the largest immediate sum.
- Fewer than three stones remain: the loop stops at `n - 1`.
- Deep suffixes (`n` up to `5 * 10^4`): with the reference recursion, the recursion limit must accommodate the depth; the state count is still linear.
