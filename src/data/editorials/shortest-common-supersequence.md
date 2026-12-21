Return the shortest string that contains both `str1` and `str2` as subsequences (any one if several exist). A supersequence must interleave the two strings, so its length is at least $m + n - \mathrm{LCS}(str1, str2)$: the characters of a longest common subsequence can be written once, and everything else twice. The traps are concatenating the strings (valid but far from shortest), greedily merging equal characters (a locally equal pair may not belong to the LCS), and computing only the LCS length without reconstructing the string.

## Approach

1. Build the LCS table `f[i][j]` for prefixes `str1[:i]`, `str2[:j]`: `f[i][j] = f[i-1][j-1] + 1` when the last characters match, otherwise `max(f[i-1][j], f[i][j-1])`.
2. Walk back from `(m, n)` with `i = m`, `j = n`, collecting characters into `ans` in reverse order.
3. If `i == 0`, the rest of `str2` must be used: append `str2[j-1]` and decrement `j`. Symmetrically for `j == 0`.
4. Otherwise, if `f[i][j] == f[i-1][j]`, the LCS can be achieved without `str1[i-1]`, so append it and decrement `i`. Else if `f[i][j] == f[i][j-1]`, append `str2[j-1]` and decrement `j`.
5. Otherwise the last characters match and both shorten the LCS: append either one (they are equal) and decrement both.
6. Reverse `ans`.

```text
f = LCS table of size (m+1) x (n+1)
ans = []
i, j = m, n
while i > 0 or j > 0:
    if i == 0: j -= 1; ans.push(str2[j])
    elif j == 0: i -= 1; ans.push(str1[i])
    elif f[i][j] == f[i-1][j]: i -= 1; ans.push(str1[i])
    elif f[i][j] == f[i][j-1]: j -= 1; ans.push(str2[j])
    else: i -= 1; j -= 1; ans.push(str1[i])
return reverse(ans)
```

`f[i][j]` is exactly the LCS length by the standard recurrence. The walk consumes every character of both strings: each step appends a character from whichever pointer moves, and matched steps move both. So both strings are subsequences of the reversed result, and the result is a valid supersequence. Matched steps use equal characters and form a common subsequence of length `f[m][n]`, so the result has length $m + n - \mathrm{LCS}$ - the lower bound for any supersequence - hence it is shortest.

## Complexity

- **Time:** $O(mn)$ for the table and $O(m+n)$ for the walk.
- **Space:** $O(mn)$ for the table; the answer adds $O(m+n)$.

## Edge cases

- Identical strings: the answer is the string itself.
- One string a subsequence of the other: the longer string.
- No common characters: all $m+n$ characters appear, still preserving the order of each string.
- Common prefix or suffix: merged once by the matching steps.
- Lengths up to 1000: the $10^6$-cell table is the intended bound.
