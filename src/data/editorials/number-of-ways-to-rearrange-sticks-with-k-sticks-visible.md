We count permutations of `n` distinct-length sticks in which exactly `k` sticks are visible from the left. A stick is visible when no longer stick stands to its left, so the visible sticks are the left-to-right record maxima. With `n` up to 1000, enumerating permutations is hopeless. The structure that matters is what happens when the shortest stick is inserted into an arrangement of the others: it is visible only at the very front, and otherwise it changes nothing.

## The key observation

Take a permutation of `i` sticks and remove the shortest one. The remaining `i-1` sticks keep their relative order, and their visible count is unchanged unless the shortest stick was first. Removing it from the front exposes the next stick, but the count of visible sticks stays the same: the shortest was visible, and the next one becomes visible in its place. Therefore, when inserting the shortest stick into a permutation of `i-1`:

- Put it at the front: it is visible, and the rest keep all their visible sticks, so the count increases by one.
- Put it in any of the other `i-1` positions: it is hidden behind a longer stick, so the count is unchanged.

## Approach

Let `dp[i][j]` be the number of arrangements of `i` sticks with exactly `j` visible. The base case is the empty arrangement, `dp[0][0] = 1`. The observation gives

$$dp[i][j] = dp[i-1][j-1] + (i-1)\,dp[i-1][j].$$

The first term is the shortest stick at the front; the second is one of the `i-1` non-front positions. Only columns up to `k` are needed, because a state with more than `k` visible sticks can never come back down to `k`. Fill rows in increasing `i` and return `dp[n][k]` modulo $10^9+7$.

```text
dp = (n + 1) x (k + 1) zeros
dp[0][0] = 1

for i in 1 .. n:
    for j in 1 .. k:
        dp[i][j] = (dp[i-1][j-1] + (i-1) * dp[i-1][j]) mod MOD

return dp[n][k]
```

The recurrence partitions all permutations of `i` sticks by the position of the shortest: exactly one choice is at the front and increases the visible count, and the other `i-1` choices leave it unchanged. By induction on `i`, each `dp[i][j]` counts exactly the arrangements with `j` visible sticks, so the final entry is the answer. Truncating at column `k` is safe because both transitions only move from a column at most `j` to `j`.

## Complexity

- **Time:** `O(nk)` - one constant-time transition per table entry.
- **Space:** `O(nk)` for the DP table as written; a rolling row would reduce it to `O(k)`.

## Edge cases

- `k = n`: every stick must be visible, which happens only in increasing order, so the answer is `1`.
- `k = 1`: only the first stick is visible, which requires the tallest stick first; the answer is `(n-1)!`.
- `n = 1, k = 1`: the single arrangement is counted by the base case and recurrence.
- `k > n`: no arrangement exists, and the table's zero entries give `0` (the constraints exclude it).
- Large counts: the modulo is applied at every transition, so intermediate values stay bounded.
