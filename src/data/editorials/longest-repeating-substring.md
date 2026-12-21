Return the length of the longest substring of `s` that occurs at least twice, or `0` if no substring repeats. Occurrences are allowed to overlap, so `"aaa"` has a repeating substring `"aa"` of length 2. With `|s| <= 2000`, the naive trap is generating every substring and comparing pairs - there are \(O(n^2)\) substrings and comparisons cost \(O(n)\), giving \(O(n^3)\) or worse.

## The key observation

A substring repeats exactly when it is a common suffix of two different prefixes of `s`. So it is enough to compare every pair of end positions `i > j` and measure how far the characters match backwards.

## Approach

The reference uses a 2D DP where `f[i][j]` is the length of the longest common suffix ending exactly at positions `i` and `j`, with `i > j`.

1. Iterate `i` from `1` to `n-1`, and `j` from `0` to `i-1`.
2. If `s[i] == s[j]`, set `f[i][j] = 1 + f[i-1][j-1]` when `j > 0`, otherwise `1`.
3. Track the maximum over all entries and return it.

Only the half-plane `j < i` is needed: the pair is unordered and `i > j` guarantees the two occurrences end at different positions. The `j == 0` case has no cell to its upper-left, so a match there is a common suffix of length 1.

```text
n = len(s)
f = n x n zeros
ans = 0
for i in 1..n-1:
    for j in 0..i-1:
        if s[i] == s[j]:
            f[i][j] = 1 + (j > 0 ? f[i-1][j-1] : 0)
            ans = max(ans, f[i][j])
return ans
```

By induction on `i`, `f[i][j]` is the length of the longest common suffix of the prefixes ending at `i` and `j`. A common suffix of length `L > 0` must match at `i` and `j` and have a common suffix of length `L - 1` at `i-1` and `j-1`, which is maximal by the induction hypothesis; adding the matching character gives the recurrence. Conversely the recurrence's value is realized by the two occurrences ending at `i` and `j`. Since `i != j`, these are two distinct occurrences, even when they overlap. Taking the maximum over all pairs therefore gives the longest repeated substring, and if nothing matches, the zero-initialized table returns `0`.

## Complexity

- **Time:** \(O(n^2)\) - one constant-time transition per pair of indices.
- **Space:** \(O(n^2)\) - the full DP table, which is \(4 \cdot 10^6\) entries at the limit.

## Edge cases

- No repeated characters, e.g. `"abcd"`: every comparison fails and the answer is `0`.
- Single character: the loops never run, answer `0`.
- All identical characters, e.g. `"aaaa"`: overlapping matches give `n - 1`.
- A repeated pair at the start of the string: handled by the `j == 0` branch.
- Repetition of length 1, e.g. `"aa"`: returns `1`.
