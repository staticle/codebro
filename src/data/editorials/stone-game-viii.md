Alice and Bob alternate removing a prefix of the row - but only if it has more than one stone - scoring its sum and putting that sum back as a single stone on the left. Alice maximizes the final score difference, Bob minimizes it. With $n$ up to $10^5$, the naive trap is exploring the game tree, which branches at every move. The constraint that matters is that the row always has a very rigid shape: a merged block on the left followed by an untouched suffix of the original stones.

## The key observation

Let $P$ be prefix sums of `stones`. After any sequence of moves the row is exactly `[P[i-1], stones[i], ..., stones[n-1]]` for some `i`: the left block holds the total of everything removed, and the rest is the original suffix. Initially the row is `[P[0], stones[1], ...]`, which is state `i = 1`. From state `i`, a move picks `j > i`, removes the block plus `stones[i..j-1]`, scores `P[j-1]`, and leaves state `j` (`j = n` ends the game).

## Approach

Let `g(i)` be the optimal difference (player to move minus opponent) from state `i`, with `g(n) = 0`. Then `g(i) = max over j > i of (P[j-1] - g(j))`. The reference evaluates this recursively with memoization, precomputed prefix sums, and the algebraic rewrite `g(i) = max(g(i+1), P[i] - g(i+1))`: by definition `g(i+1)` already is the maximum over `j > i+1`, so only the `j = i+1` move (payoff `P[i] - g(i+1)`) needs a separate comparison. The base case `i >= n-1` returns `P[n-1]`, the score of taking all remaining stones. The answer is `g(1)`, because state 1 is the initial row and every legal first move removes at least two stones.

```text
P = prefix sums of stones
cache = {}
dfs(i):
    if i >= n - 1:
        return P[n - 1]
    if i in cache:
        return cache[i]
    best = max(dfs(i + 1), P[i] - dfs(i + 1))
    cache[i] = best
    return best
return dfs(1)
```

The state description is preserved by every move, so the game is exactly the sequence of states `1 < j_1 < ... < n`. For `g`, the value of moving to `j` is `P[j-1]` minus the opponent's advantage `g(j)`, and taking the maximum over all `j` is the minimax definition. Induction downward from the base `g(n-1) = P[n-1]` (only one move remains) establishes the recursion, and the rewrite is a telescoping identity on that maximum, not an approximation. Hence `dfs(1)` is the game value under optimal play.

## Complexity

- **Time:** $O(n)$ - one memoized state per index, constant work per state.
- **Space:** $O(n)$ for the prefix sums and memo (the recursion depth is also $O(n)$).

## Edge cases

- `n = 2`: Alice must take both stones, so the answer is their sum.
- Negative stones: prefix sums can decrease, and the maximum handles negative payoffs correctly.
- All stones negative: taking everything is not always best, and the recursion decides.
- Base case `i = n-1`: returns `P[n-1]`, the value of the forced final move.
- Prefix sums up to $10^9$: use 64-bit integers in the difference.
