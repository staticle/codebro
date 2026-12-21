We may delete characters of `source` only at indices listed in `targetIndices`, and only while `pattern` stays a subsequence; deleted indices never shift the others. Maximize the number of deletions. With `n <= 3000` and `|pattern| <= n`, the naive traps are enumerating subsets or removal orders of `targetIndices` (exponential) or rechecking the subsequence after every candidate deletion for `O(n^2 * m)` overall. The reference instead decides, left to right, for every source character whether it is deleted or matched, with a small dynamic program.

## Approach

Let `m = len(source)`, `p = len(pattern)` and `S` the set of target indices. Define `f[i][j]` as the maximum number of deletions among the first `i` source characters while the first `j` pattern characters are still matched as a subsequence of what remains. Base `f[0][0] = 0`, everything else `-inf`. For each character `i` (1-based) and each `j`:

- Delete it: allowed only if `i-1` is in `S`, giving `f[i][j] = f[i-1][j] + 1`. If it is not in `S` the character is simply kept, `f[i][j] = f[i-1][j]`.
- Match it: if `source[i-1] == pattern[j-1]`, also consider `f[i][j] = max(f[i][j], f[i-1][j-1])` - the character is kept and advances the match, so it earns nothing.

The answer is `f[m][p]`.

```text
f[0][0] = 0; all other f = -inf
for i = 1 .. m:
    for j = 0 .. p:
        f[i][j] = f[i-1][j] + (1 if (i-1) in S else 0)
        if j > 0 and source[i-1] == pattern[j-1]:
            f[i][j] = max(f[i][j], f[i-1][j-1])
return f[m][p]
```

Invariant: `f[i][j]` is the best deletion count after processing `i` characters with `j` pattern characters matched. Each character is either removed (only when allowed, gaining one) or kept; a kept character either does nothing or matches the next pattern character, which is exactly the two transitions. Deleting a character is never worse than keeping it unmatched when both are possible, which is why the first transition adds the indicator directly. The final state `f[m][p]` is finite because `pattern` is guaranteed to be a subsequence of `source` initially.

## Complexity

- **Time:** `O(m * p)` - one constant-time transition per state (at most 9 million).
- **Space:** `O(m * p)` in the reference; a rolling row of `p + 1` entries would suffice.

## Edge cases

- `pattern == source`: 0 - nothing can be removed.
- Target indices covering everything: only characters unused by some embedding can go.
- A target index that no embedding uses: always removable.
- Single-character pattern: it only needs one occurrence.
- Source characters outside `targetIndices` can never be removed and are just kept.
- Repeated characters: the DP tries every match position, so the best embedding is found.
