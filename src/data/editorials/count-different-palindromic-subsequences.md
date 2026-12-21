Count the distinct non-empty palindromic subsequences of a string over the alphabet `{a, b, c, d}`, modulo $10^9 + 7$, for up to 1000 characters. The naive trap is enumerating subsequences, which is exponential ($2^n$), or counting palindromes per index pair, which counts the same string once per embedding - `bcb` occurs twice in `bccb` but is one distinct sequence. The constraint that makes the problem tractable is the tiny alphabet: a palindrome is fully classified by its outer character, and there are only four possibilities.

## The key observation

Every non-empty palindrome has a unique first character `c`, equal to its last. So instead of counting palindromes as a whole, keep four counts per interval: `dp[i][j][c]` is the number of distinct palindromes inside `s[i..j]` whose first and last character are `c` (a single character counts once, in its own class). The classes are disjoint, so summing them gives the answer, and duplicates across embeddings vanish because each distinct string lands in exactly one class.

## Approach

- Base case: `dp[i][i][s[i]] = 1`.
- For every interval length `l` from 2 to `n`, and every `i` with `j = i + l - 1`, for each `c` in `abcd`:
  - If `s[i] == s[j] == c`: `dp[i][j][c] = 2 + sum over c' of dp[i+1][j-1][c']`.
  - Else if `s[i] == c`: `dp[i][j][c] = dp[i][j-1][c]`.
  - Else if `s[j] == c`: `dp[i][j][c] = dp[i+1][j][c]`.
  - Else: `dp[i][j][c] = dp[i+1][j-1][c]`.
- Reduce every value modulo $10^9 + 7$ and return the sum of `dp[0][n-1]` over the four classes.

```text
dp[i][i][s[i]] = 1
for l in 2..n:
    for i in 0..n-l:
        j = i + l - 1
        for c in abcd:
            if s[i] == c and s[j] == c:
                dp[i][j][c] = 2 + sum(dp[i+1][j-1])
            elif s[i] == c:
                dp[i][j][c] = dp[i][j-1][c]
            elif s[j] == c:
                dp[i][j][c] = dp[i+1][j][c]
            else:
                dp[i][j][c] = dp[i+1][j-1][c]
return sum(dp[0][n-1]) % MOD
```

When both ends are `c`, the palindromes in that class are exactly `"c"`, `"cc"`, and `c + p + c` for each non-empty inner palindrome `p`. The wrap is injective - stripping the outer pair recovers `p` - and every `c`-palindrome of length at least three has an interior palindrome that lies in `s[i+1..j-1]`, so nothing is missed and nothing is duplicated (`"c"` and `"cc"` are the only lengths below three). When only one end is `c`, a `c`-palindrome cannot end at the other end, so it lives in the interval with that end removed. When neither end is `c`, it must avoid both ends. Induction over increasing length gives the counts for every interval, and the modulo keeps the numbers bounded.

## Complexity

- **Time:** $O(n^2)$ with a factor of 4 - four constant-time transitions per interval.
- **Space:** $O(n^2)$ for the table, with a factor of 4 per cell.

## Edge cases

- A single character: one palindrome, the answer is 1.
- All characters equal: the answer is `n`, one palindrome per length.
- Only two distinct letters: still handled, the unused classes stay zero.
- Very long palindromic sequences: values wrap around the modulus, as in the second example.
- Length-2 intervals where both characters match: `"c"` and `"cc"` are counted, from `2 + sum(empty)`.
