Pick as many pairwise non-overlapping substrings of `s` as possible, where each is a palindrome of length at least `k`. With `|s| <= 2000` there are `O(n^2)` substrings and exponentially many selections, so brute-force enumeration is hopeless. A greedy that grabs the first palindrome it sees is also risky without a proof. The reference solution is a two-stage DP: a palindrome table, then an interval DP over suffixes.

## Approach

- `g[i][j]` says whether `s[i..j]` is a palindrome. Initialize every entry to `true` (the empty and one-character interiors are palindromes), then fill from the right: for `i` from `n-1` down and `j` from `i+1` up, `g[i][j] = s[i] == s[j] and g[i+1][j-1]`.
- `f[i]` is the best count for the suffix `s[i..]`, with `f[n] = 0`.
- For `i` from `n-1` down: first `f[i] = f[i+1]` (skip `s[i]`), then for every `j >= i + k - 1` with `g[i][j]`, set `f[i] = max(f[i], 1 + f[j+1])`.
- Return `f[0]`.

```text
g[i][j] = true for all i, j
for i in n-1..0:
    for j in i+1..n-1:
        g[i][j] = s[i] == s[j] and g[i+1][j-1]
f[n] = 0
for i in n-1..0:
    f[i] = f[i+1]
    for j in i+k-1..n-1:
        if g[i][j]:
            f[i] = max(f[i], 1 + f[j+1])
return f[0]
```

Consider the suffix starting at `i`. In an optimal selection either `s[i]` is unused, worth `f[i+1]`, or it belongs to a chosen palindrome. Since selections are non-overlapping and lie in the suffix, nothing can cover `s[i]` from the left, so that palindrome starts exactly at `i`, say it ends at `j`. The remainder is an optimal selection of `s[j+1..]`, giving `1 + f[j+1]`. Taking the best over all valid `j` makes the recurrence exhaustive, and backward induction gives `f[i]` = the optimum. The table `g` is correct because a substring is a palindrome exactly when its ends match and its interior is.

## Complexity

- **Time:** `O(n^2)` - both the palindrome table and the DP scan `O(n^2)` pairs.
- **Space:** `O(n^2)` for `g` and `O(n)` for `f`.

## Edge cases

- `k > n`: no substring is long enough, answer `0`.
- `k = 1`: every character is a palindrome, so the answer is `n`.
- No palindrome of length at least `k`: `0`, as in `"adbcda"` with `k = 2`.
- Odd and even palindromes are both covered by the `g[i+1][j-1]` base cases.
- Overlapping candidates such as `"aaaa"` are forced apart by the DP, which only continues after `j`.
- The whole string may be one palindrome, in which case the answer can be `1` even when shorter palindromes exist.
