Stones lie in a row. Alice splits the row into two non-empty parts; Bob computes both sums, throws away the larger part, and Alice scores the smaller one (on a tie she chooses which part to keep). Play continues on the remaining part until one stone is left. Return Alice's maximum total score. With up to 500 stones the game tree is exponential, and greedy splitting is not optimal, so the reference uses memoized interval DP with prefix sums and two pruning rules.

## Approach

- Build prefix sums `s`, so `sum(i..j) = s[j+1] - s[i]`.
- Define `dfs(i, j)` as the best additional score from the row `i..j`; an empty or single-stone row scores `0`.
- Try every split `k` and let `l = sum(i..k)`, `r = sum(k+1..j)`:
- If `l < r`, Bob discards the right part: gain `l` and recurse on `(i, k)`.
- If `l > r`, gain `r` and recurse on `(k+1, j)`.
- If `l == r`, Alice picks the better of the two continuations.
- Memoize each `(i, j)`.
- Prune: the future score from a part never exceeds its sum, so when `l < r` the candidate is at most `2l`; skip it once `ans >= 2l`. When `l > r`, `r` shrinks as `k` grows, so once `ans >= 2r` every later split has candidate at most `2r' <= 2r <= ans` and the loop can break.

```text
s = prefix sums of stoneValue
dfs(i, j):
    if i >= j: return 0
    if memo[i][j] is set: return memo[i][j]
    ans = 0
    l = 0
    r = s[j+1] - s[i]
    for k = i to j-1:
        l += stoneValue[k]
        r -= stoneValue[k]
        if l < r:
            if ans >= 2*l: continue
            ans = max(ans, l + dfs(i, k))
        else if l > r:
            if ans >= 2*r: break
            ans = max(ans, r + dfs(k+1, j))
        else:
            ans = max(ans, l + dfs(i, k), r + dfs(k+1, j))
    memo[i][j] = ans
    return ans

return dfs(0, n-1)
```

By induction on the interval length, `dfs(i, j)` is the maximum future score: after the split the game is exactly the same game on the retained row, Alice's immediate gain is the smaller sum (or the chosen one on a tie), and maximizing over all splits is optimal play. Memoization is valid because the state is fully described by `(i, j)`. The pruning is safe: it only discards candidates that cannot exceed the current best, and the break rule relies on `r` being non-increasing in `k`.

## Complexity

- **Time:** `O(n^3)` worst case - `O(n^2)` states with up to `O(n)` splits each; the pruning usually cuts this substantially.
- **Space:** `O(n^2)` for the memo table plus `O(n)` recursion depth.

## Edge cases

- A single stone: `dfs` returns `0` immediately.
- All stones equal: every split ties, and Alice picks the better half each time.
- Large values: sums reach `5 * 10^8`, so 64-bit arithmetic is needed in fixed-width languages.
- Memo sentinel: `0` is a valid score, so ports must use a separate "unset" marker (the JS reference uses `-1`).
