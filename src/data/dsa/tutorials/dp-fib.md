# Fibonacci (memoised DP)

The naive recursion `fib(n) = fib(n-1) + fib(n-2)` re-explores the same subproblems
exponentially often. **Memoisation** gives every subproblem one slot in a table and
fills the table once, left to right: each `fib(k)` is computed a single time and then
reused, turning an exponential recursion tree into a linear scan.

## Operations

- **fill** — store the base cases, then compute `dp[i] = dp[i-1] + dp[i-2]` for
  i = 2..8; a cell turns green once its value is stored.
- **lookup** — answer a later query from the memo: a cache hit, no recursion at all.
- **recursive** — walk the naive fib(8) call tree (top three levels drawn): each
  call splits into two sub-calls and every child recomputes what its sibling
  already did — 67 calls for fib(8), 34 of them base cases, where the table fill
  needs only 9 cells.
- **memo** — the memoised recursion: each `dp[i]` is computed once, stored and
  reused, so the tree never grows and fib(8) is a straight read from the memo.

```text
dp[0] = 0
dp[1] = 1
dp[2] = dp[1] + dp[0] = 1
dp[3] = dp[2] + dp[1] = 2
dp[4] = 3    dp[5] = 5    dp[6] = 8    dp[7] = 13
dp[8] = dp[7] + dp[6] = 13 + 8 = 21
```

## Complexity

| operation | cost |
| --- | --- |
| time | O(n) |
| space | O(n) |

## Applications

Any recurrence with overlapping subproblems — min-cost climbing strokes, house
robbing, coin change — is memoised the same way: identify the state, store it once,
reuse it everywhere.