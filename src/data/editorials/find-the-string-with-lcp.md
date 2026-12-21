Given an `n x n` matrix `lcp` where `lcp[i][j]` is the length of the longest common prefix of the suffixes `word[i..]` and `word[j..]`, find the lexicographically smallest string `word` producing it, or `""` if none exists. `n` is up to 1000, so `O(n^2)` is the budget and a single wrong entry anywhere invalidates the whole matrix.

## The key observation

`lcp[i][j] > 0` exactly when `word[i] == word[j]`, and then `lcp[i][j] = 1 + lcp[i+1][j+1]`; if the characters differ, `lcp[i][j] = 0` (with `lcp` beyond the end treated as 0). So positive entries define equivalence classes of positions that must share a letter, and the matrix is valid iff the string built from those classes satisfies the recurrence in every cell.

## Approach

- Build the string greedily: let `i` be the first unassigned position; for each letter `c` from `'a'` on, assign `c` to every `j >= i` with `lcp[i][j] > 0`, then advance `i` past assigned positions. Positions sharing a positive LCP with `i` must equal `word[i]`, and giving each class the smallest unused letter is lexicographically optimal.
- If any position is unassigned after 26 letters, return `""`.
- Verify from the bottom right: for all `i, j` in decreasing order, if `s[i] == s[j]`, require `lcp[i][j] == 1` when `i` or `j` is `n-1`, else require `lcp[i][j] == lcp[i+1][j+1] + 1`; if the characters differ, require `lcp[i][j] == 0`.

```text
s = [null] * n
i = 0
for c in 'a' .. 'z':
    while i < n and s[i] != null: i += 1
    if i == n: break
    for j = i .. n-1:
        if lcp[i][j] > 0: s[j] = c
if any s[j] == null: return ""
for i = n-1 down to 0:
    for j = n-1 down to 0:
        if s[i] == s[j]:
            expected = 1 if i == n-1 or j == n-1 else lcp[i+1][j+1] + 1
            if lcp[i][j] != expected: return ""
        elif lcp[i][j] != 0: return ""
return join(s)
```

Greedy optimality: any valid string must give equal letters to positions joined by a positive `lcp[i][j]`, so the classes are forced. Processing classes by their first position and using the smallest letter not used by an earlier class gives the lexicographically smallest string - a larger letter would only make the string larger at that class's first position. The verification is exact because the LCP matrix of a string is the unique solution of the recurrence: 0 for different characters and `1 + lcp[i+1][j+1]` for equal ones, with `1` at the boundary. Checking every cell bottom-up proves the constructed string's matrix agrees with the input, and the diagonal check enforces `lcp[i][i] = n - i`.

## Complexity

- **Time:** `O(n^2)` for the assignment and `O(n^2)` for the verification.
- **Space:** `O(n)` for the string, besides the input.

## Edge cases

- `n = 1`: `[[1]]` gives `"a"`; any other value is invalid.
- Diagonal violations such as `lcp[3][3] = 3` with `n = 4` are caught.
- More than 26 equivalence classes: impossible, return `""`.
- Asymmetric or inconsistent matrices are rejected cell by cell.
- `lcp[i][j]` larger than `n - max(i, j)` fails through the boundary condition.
- Equal letters with an off-diagonal zero are rejected.
