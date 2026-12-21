Two lowercase strings are given, and characters may be deleted from either one at a cost equal to their ASCII values, with the goal that the two remaining strings are equal and the total cost is minimal. Both lengths can reach 1000, so enumerating subsequences is hopeless. The naive trap is to greedily delete mismatched characters left to right; the best alignment often deletes a character early to keep a longer, heavier shared subsequence later. The right frame is that the kept characters form a common subsequence, so the problem is a weighted longest common subsequence: minimize deleted ASCII = total ASCII - maximize kept ASCII.

## Approach

Let `f[i][j]` be the minimum deletion cost that makes the prefixes `s1[:i]` and `s2[:j]` equal.

- Base cases: with one string empty, everything in the other must go, so `f[i][0] = f[i-1][0] + ord(s1[i-1])` and `f[0][j] = f[0][j-1] + ord(s2[j-1])`.
- If `s1[i-1] == s2[j-1]`, the last characters can be matched and kept for free, so `f[i][j] = f[i-1][j-1]`.
- Otherwise the last characters cannot both be kept as a matched pair, so at least one is deleted: `f[i][j] = min(f[i-1][j] + ord(s1[i-1]), f[i][j-1] + ord(s2[j-1]))`.

The answer is `f[m][n]`.

```text
for i in 1..m: f[i][0] = f[i-1][0] + ord(s1[i-1])
for j in 1..n: f[0][j] = f[0][j-1] + ord(s2[j-1])
for i in 1..m:
    for j in 1..n:
        if s1[i-1] == s2[j-1]:
            f[i][j] = f[i-1][j-1]
        else:
            f[i][j] = min(f[i-1][j] + ord(s1[i-1]),
                          f[i][j-1] + ord(s2[j-1]))
return f[m][n]
```

Correctness is by induction on `i + j`. Consider an optimal solution for the two prefixes. If the final characters are equal, some optimal solution keeps both: matching them costs nothing and cannot hurt, since any common subsequence of the shorter prefixes extends with this pair. So the equal case is exact. If they differ, they cannot be matched to each other, and they also cannot both be kept matched elsewhere - that would cross pairs. Hence at least one is deleted, and the two branches cover deleting the last character of `s1` or of `s2`, each adding its exact ASCII cost plus an optimal remainder. The base rows cover empty prefixes.

## Complexity

- **Time:** `O(mn)` - one constant-time transition per table cell.
- **Space:** `O(mn)` for the table, reducible to `O(n)` with a rolling row since each cell reads only the previous row and the cell to its left.

## Edge cases

- Identical strings: every character matches, cost `0`.
- No common character: everything is deleted, cost is the ASCII sum of both strings.
- One string a subsequence of the other: only the leftover characters of the longer string are deleted.
- Repeated characters: the DP explores all alignments, which greedy matching does not.
- Single-character strings: either equal (`0`) or both deleted.
- One-character versus many: the recurrence degenerates to comparing against every prefix of the longer string.
- Large inputs: costs can reach roughly `2 * 1000 * 122`, so use a wide integer type in fixed-width languages.
