Partition `s` into the fewest contiguous substrings whose numeric values are each at most `k`, or return `-1` if no such partition exists. Digits are `1` through `9`, `s` can have length $10^5$, and `k` can be as large as $10^9$. Enumerating all partitions is exponential; a DP over suffix starts is the natural way to share work.

## The key observation

Suppose a good partition starts at index `i` and its first piece is `s[i..j]`. That piece must have value at most `k`, and the rest of the partition is an independent subproblem starting at `j + 1`. Because the digits are positive, extending the piece only multiplies the current value by 10 and adds a digit, so the value strictly increases. Once it exceeds `k`, no longer piece can be valid and the loop can stop.

## Approach

Define `dfs(i)` as the minimum number of pieces needed for the suffix starting at `i`. Try every `j` from `i` forward, building the piece value incrementally; stop when the value exceeds `k`. For each valid piece, recurse on `j + 1` and keep the minimum. Add one for the piece just chosen. Memoize each suffix so it is solved once.

```text
memo = empty
dfs(i):
    if i >= n: return 0
    if i in memo: return memo[i]
    best = INF
    v = 0
    for j = i..n-1:
        v = v * 10 + int(s[j])
        if v > k: break
        best = min(best, dfs(j + 1))
    memo[i] = best + 1
    return memo[i]

ans = dfs(0)
return -1 if ans >= INF else ans
```

The recurrence is complete: every good partition chooses some first piece with value at most `k`, followed by a good partition of the remainder, and every such choice is tried. By induction on the suffix start - the recursive calls always have a larger index - `dfs(i)` returns the true minimum, or `INF` when no valid piece exists. The `+ 1` counts the current piece; if `best` stayed `INF`, adding one cannot make it a valid finite answer, and the final comparison reports `-1`.

## Complexity

- **Time:** $O(n \log_{10} k)$ - there are `n` suffix states, and from each state the value loop stops after at most about ten digits because `k <= 10^9`.
- **Space:** $O(n)$ - the memo table and the recursion stack in the worst case.

## Edge cases

- A single digit greater than `k`: every loop breaks immediately, so the answer is `-1`.
- The whole string's value is at most `k`: one piece is valid and `dfs(0)` returns `1`.
- `k` is small but every digit fits: many short pieces are forced, and the DP chooses the minimum.
- Leading digits are never zero, so a longer substring always has a strictly larger value; the `break` is safe.
- A suffix with no valid first piece is memoized as impossible, preventing repeated work on the same dead end.
