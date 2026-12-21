Cut `s` into exactly `k` non-empty contiguous pieces and make every piece a palindrome, changing as few characters as possible; return the minimum number of changes. With `k <= s.length <= 100`, enumerating partitions is exponential - the naive trap is trying every cut set and re-checking each piece, or greedily cutting whenever a piece is already a palindrome, which can starve later pieces. The problem decomposes into two layers: the cost of making any one substring a palindrome, and a DP that composes those costs across exactly `k` pieces.

## Approach

1. Precompute `cost[i][j]`, the number of character changes needed to turn `s[i..j]` into a palindrome. A one-character substring costs `0`; for a wider one, the outer pair either matches or costs one change, and the inside is already known: `cost[i][j] = cost[i+1][j-1] + (s[i] != s[j])`. Fill `i` from `n-1` down to `0` and `j` upward so `cost[i+1][j-1]` is ready.
2. Let `dp[i][j]` be the minimum changes to split the prefix of length `i` into exactly `j` palindromic pieces.
3. Base: one piece is the whole prefix, `dp[i][1] = cost[0][i-1]`.
4. Transition: the last piece is `s[h..i-1]` for some cut `h` between `j-1` and `i-1`. The prefix of length `h` must itself hold `j-1` non-empty pieces, so `dp[i][j] = min(dp[h][j-1] + cost[h][i-1])` over that range.
5. Return `dp[n][k]`.

```text
cost = n x n matrix of zeros
for i from n-1 down to 0:
    for j from i+1 to n-1:
        cost[i][j] = (s[i] != s[j]) + (i+1 < j ? cost[i+1][j-1] : 0)

dp = (n+1) x (k+1) matrix, dp[0][0] = 0
for i from 1 to n:
    for j from 1 to min(i, k):
        if j == 1:
            dp[i][j] = cost[0][i-1]
        else:
            dp[i][j] = infinity
            for h from j-1 to i-1:
                dp[i][j] = min(dp[i][j], dp[h][j-1] + cost[h][i-1])
return dp[n][k]
```

The `cost` recurrence is correct because a palindrome is determined by its mirrored pairs: each pair contributes `1` exactly when the two characters differ, and the pairs are independent of each other. For `dp`, the invariant is that `dp[i][j]` is the minimum over all ways to write `s[0..i-1]` as `j` non-empty palindromic pieces after edits. Every such split has a last piece starting at some `h >= j-1`, and the part before it is an optimal `(j-1)`-piece split of the prefix of length `h`; conversely every transition combines a feasible prefix split with a feasible last piece, so no candidate is invalid. Induction on `i` and `j` gives the optimum at `dp[n][k]`.

## Complexity

- **Time:** `O(n^2)` for the cost table plus `O(n^2 k)` for the DP - `n*k` states, each scanning up to `n` cut positions.
- **Space:** `O(n^2)` for `cost` and `O(n k)` for `dp`, both small at `n = 100`.

## Edge cases

- `k = 1`: the answer is simply `cost[0][n-1]`.
- `k = n`: every character is its own piece, so the answer is `0`.
- Already-palindromic pieces, as in `"aabbc"` with `k = 3`, give `0`.
- A string of one repeated character costs `0` for every `k`.
- `n = 1, k = 1`: one piece, no changes.
- The cut range starts at `j-1` so earlier pieces can each hold at least one character, and stops at `i-1` so the last piece is non-empty.
- Uneven piece lengths are allowed; nothing forces the pieces to be the same size.
