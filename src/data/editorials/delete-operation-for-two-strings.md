Given `word1` and `word2`, return the minimum number of single-character deletions that make the two strings equal. The naive trap is to delete only from one string, or to greedily match characters left to right - both can be far from optimal. A cleaner way to see the problem: whatever survives in both strings must be a common subsequence, so the best is to keep a longest common subsequence (LCS) and delete everything else, giving `m + n - 2 * LCS`. With lengths up to 500, an $O(mn)$ DP is comfortable.

## Approach

Let `f[i][j]` be the minimum deletions needed to make the prefixes `word1[0..i)` and `word2[0..j)` equal.

1. Base cases: `f[i][0] = i` (delete all of `word1`'s prefix) and `f[0][j] = j`.
2. If `word1[i-1] == word2[j-1]`, the last characters can be kept together: `f[i][j] = f[i-1][j-1]`.
3. Otherwise one of the two last characters must go: `f[i][j] = 1 + min(f[i-1][j], f[i][j-1])`.

The answer is `f[m][n]`.

```text
f[i][0] = i for all i
f[0][j] = j for all j
for i in 1..m:
    for j in 1..n:
        if word1[i-1] == word2[j-1]:
            f[i][j] = f[i-1][j-1]
        else:
            f[i][j] = 1 + min(f[i-1][j], f[i][j-1])
return f[m][n]
```

The invariant is that `f[i][j]` is optimal for the two prefixes. The base cases are forced: the only way to equalize with an empty string is to delete everything in the other one. For the step, consider an optimal sequence of deletions. If the last characters are equal, there is an optimal solution that keeps both: matching them costs nothing and any solution that deletes one of them can be rearranged to match them instead without increasing the count (an exchange argument on the two identical characters). If they differ, they cannot both survive as the final characters, so at least one is deleted, and after that deletion the remainder is an optimal problem on one smaller prefix - exactly the two branches minimized above. By induction the table entries are correct, and `f[m][n]` is the answer.

## Complexity

- **Time:** $O(m \cdot n)$ - one constant-time transition per table cell.
- **Space:** $O(m \cdot n)$ for the table; keeping only the previous row reduces it to $O(\min(m, n))$.

## Edge cases

- Identical strings: every pair matches along the diagonal, answer `0`.
- No common characters: every character must be deleted, answer `m + n`.
- One string a subsequence of the other: only the extra characters are deleted.
- Repeated characters: the DP considers every alignment, so it does not commit to a bad greedy match.
- A single-character string: the answer is `0` if it appears in the other string, otherwise `len(other) + 1`.
