Bob plays `n` rounds against Alice's fixed sequence, never summoning the same creature twice in a row, and we count how many of his sequences end with strictly more points than Alice. Enumerating Bob's choices is `3 * 2^(n-1)` - hopeless for `n = 1000`. What is small: the score difference (between `-n` and `n`) and Bob's last creature (three options, or none yet). Those facts - round, difference, last move - are the whole state.

## Approach

Encode `F = 0`, `W = 1`, `E = 2`. A helper `score(alice, bob)` returns `+1` when Alice takes the round, `-1` when Bob does, and `0` for a tie: equal creatures score nothing; `F` beats `E`, `W` beats `F`, `E` beats `W`. Keep `diff = Alice - Bob`. Memoize `dfs(i, diff, last)`, the number of completions from round `i` that end with Bob ahead.

Two boundaries make it cheap. If `i == n`, return 1 when `diff < 0`. And if the remaining rounds `n - i` are at most `diff`, Bob cannot end ahead - he gains at most one point per round - so return 0 without recursing. Otherwise try each of the three creatures except `last` and sum the recursive results modulo `10^9 + 7`.

```text
memo = {}
dfs(i, diff, last):
    if n - i <= diff: return 0
    if i == n: return 1 if diff < 0 else 0
    if (i, diff, last) in memo: return memo[(i, diff, last)]
    total = 0
    for move in 0..2:
        if move == last: continue
        total += dfs(i + 1, diff + score(alice[i], move), move)
    memo[(i, diff, last)] = total % MOD
    return memo[(i, diff, last)]
```

Each valid Bob sequence corresponds to exactly one path through the recursion, since the next move depends only on the no-repeat rule. The memo key determines everything left to decide, so all paths sharing it are counted together; the base case accepts exactly the negative final difference, i.e. Bob strictly ahead. The pruning is exact: with `r` rounds left Bob's gain is at most `r`, so a difference of `diff >= r` can never become negative.

## Complexity

- **Time:** `O(n^2)` - `n` rounds times `2n + 1` differences times 4 last-move values, with 3 transitions each.
- **Space:** `O(n^2)` for the memo table.

## Edge cases

- `n = 1`: Bob wins only by summoning the creature that beats Alice's.
- Ties do not win - Bob needs a strictly greater score.
- Pruning is only valid because Bob's best case is one point per remaining round.
- The answer is taken modulo `10^9 + 7`; the raw count exceeds 64-bit for large `n`.
- The first round has no previous creature, so all three moves are allowed.
