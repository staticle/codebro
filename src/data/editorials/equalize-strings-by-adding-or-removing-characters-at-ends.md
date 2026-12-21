Only the ends can be edited: each operation adds or removes one character at the front or back. The lengths are up to 1000, so an `O(mn)` DP is fine, but the trap is reaching for ordinary edit distance or LCS as a subsequence - those allow edits in the middle and would return a smaller, wrong answer. The restriction to the ends is what shapes the solution.

## The key observation

Characters in the middle of `initial` are never touched unless everything before or after them is removed first. So the characters that survive a sequence of end operations form one contiguous substring of `initial`, and in `target` they must also occupy a contiguous block, because adding at the ends never reorders anything. If that common block has length `L`, at least `m - L` removals and `n - L` additions are needed: `m + n - 2L` operations.

Conversely, any common substring of length `L` is achievable: remove the `m - L` characters around it in `initial`, then add the `n - L` characters of `target` around it. So the answer is `m + n - 2 * (longest common substring length)`.

## Approach

The reference fills a standard longest-common-substring table. `f[i][j]` is the length of the longest common suffix of `initial[:i]` and `target[:j]`: it extends the diagonal when the two characters match and is zero otherwise. The maximum over the table is the longest common substring.

```text
f = (m+1) x (n+1) zeros
best = 0
for i in 1..m:
    for j in 1..n:
        if initial[i-1] == target[j-1]:
            f[i][j] = f[i-1][j-1] + 1
            best = max(best, f[i][j])
return m + n - 2 * best
```

By induction, `f[i][j]` equals the longest common suffix ending at positions `i-1` and `j-1`: a match extends the best suffix of the prefixes without the last characters, and a mismatch cannot end a common suffix. So `best` is the longest common substring, and the lower and upper bound arguments above show that `m + n - 2 * best` is both necessary and sufficient.

## Complexity

- **Time:** `O(m n)` - one pass over the table.
- **Space:** `O(m n)` as written; the recurrence only reads the previous row, so `O(n)` suffices.

## Edge cases

- `initial == target`: `best = m = n`, answer `0`.
- No common character: `best = 0`, answer `m + n`.
- One string contained in the other (as a substring): answer is the length difference.
- Single-character strings: `0` if equal, `2` otherwise.
- Repeated characters: the DP takes the longest run of matches, which is exactly the longest common substring.
