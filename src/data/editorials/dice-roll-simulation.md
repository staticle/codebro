Count sequences of `n` die rolls (faces 1-6) where face `i` never appears more than `rollMax[i-1]` times consecutively, modulo $10^9 + 7$. With `n` up to 5000, enumerating $6^n$ is the naive trap. A DP keyed only by the last face is the next trap: it cannot tell a run of length 1 from a run at the limit, so it cannot enforce the consecutive rule. The state must remember the current run length.

## Approach

Memoize a DFS over `(i, j, x)`: `i` rolls already made, `j` the last face (0 means none yet), `x` the length of the current run of `j`. For each next face `k` from 1 to 6: if `k != j`, the run resets, so recurse to `(i+1, k, 1)`; if `k == j`, it may continue only while `x < rollMax[j-1]`, recursing to `(i+1, j, x+1)`. When `i == n` the sequence is complete and counts as 1. The answer is `dfs(0, 0, 0)`.

```text
dfs(i, j, x):
    if i == n: return 1
    if memo[i][j][x] is set: return it
    ans = 0
    for k in 1..6:
        if k != j:
            ans += dfs(i + 1, k, 1)
        else if x < rollMax[j - 1]:
            ans += dfs(i + 1, j, x + 1)
    memo[i][j][x] = ans mod 1e9+7
    return memo[i][j][x]
```

The state contains everything the future depends on: how many rolls remain, the last face, and how long its run is. Each legal next face produces exactly one transition, and different face sequences are different strings, so summing over `k` counts each completion once. By induction on `n - i`: at `i == n` there is exactly one empty completion; for `i < n`, every legal sequence is a legal next face followed by a legal completion of the corresponding state, and the transitions enumerate all of them. The sentinel `j = 0` is not a real face, so the first roll is unconstrained.

## Complexity

- **Time:** `O(n · 7 · 16 · 6)` = `O(n)` - at most `n × 7 × 16` states (run length is capped by `max(rollMax) <= 15`), each trying six faces.
- **Space:** `O(n · 7 · 16)` for the memo table, plus `O(n)` recursion depth.

## Edge cases

- `n = 1`: 6.
- All `rollMax` equal to 1: faces must alternate, `6 · 5^(n-1)`.
- A `rollMax` smaller than `n`: long runs of that face are simply impossible; the state never exceeds the cap.
- Modulo: applied per state; without it the counts overflow.
- Streak resets to 1 on a face change, not to 0.
- Deep recursion: `n = 5000` exceeds the default recursion limit in some languages, so an iterative bottom-up version over the same states is the safe equivalent.
- The sentinel face 0 is never rolled and has no `rollMax` entry.
