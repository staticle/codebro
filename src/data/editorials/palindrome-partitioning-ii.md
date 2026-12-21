Partitioning a string into palindromes always has a trivial answer - cut between every character - so the problem is purely about doing it with the fewest cuts. With $n \le 2000$, enumerating partitions is hopeless: a string of $n$ distinct characters has $2^{n-1}$ partitions. Even a DP that re-tests palindromes with a two-pointer scan at every transition costs $O(n^3)$, which at $n = 2000$ is billions of comparisons. The way out is to answer all palindrome queries once, up front.

## Approach

Two DP layers, both quadratic:

1. **Palindrome table.** Let `g[i][j]` mean `s[i..j]` is a palindrome. Single characters and empty ranges are palindromes, so the table starts all `true`. Fill it for `i` from `n-1` down to `0` and `j` from `i+1` upward: `g[i][j] = s[i] == s[j] and g[i+1][j-1]`. Iterating `i` backwards guarantees row `i+1` is complete, and `j-1 < j` guarantees the interior in the same row is too.
2. **Minimum cuts.** Let `f[i]` be the minimum cuts for the prefix `s[0..i]`. Initialize `f[i] = i`, which is the all-singletons partition. For each `i`, try every `j <= i` where `g[j][i]` holds: the last piece is `s[j..i]`, and the prefix before it needs `f[j-1]` cuts plus one - or zero cuts when `j == 0`. Keep the minimum.

```text
g = all true, n x n
for i = n-1 down to 0:
    for j = i+1 to n-1:
        g[i][j] = s[i] == s[j] and g[i+1][j-1]

f[i] = i for every i
for i = 1 to n-1:
    for j = 0 to i:
        if g[j][i]:
            f[i] = min(f[i], 0 if j == 0 else 1 + f[j-1])
return f[n-1]
```

Every partition of `s[0..i]` ends in some final piece `s[j..i]`, which must be a palindrome, preceded by a partition of `s[0..j-1]`. The inner loop considers every such `j` and pairs it with the optimal prefix cost by induction on `i`, so `f[i]` is never worse than the best partition. It is also never better: each candidate it takes corresponds to a real partition (a palindromic last piece plus a valid prefix partition), so the minimum over candidates is achievable. The base case `f[0] = 0` is correct because one character needs no cut. The table itself is correct by induction on substring length: `s[i..j]` is a palindrome exactly when its endpoints match and its interior is.

## Complexity

- **Time:** $O(n^2)$ - about $n^2/2$ cells in each of the two loops.
- **Space:** $O(n^2)$ for the table. At $n = 2000$ that is four million booleans, comfortably small.

## Edge cases

- `n = 1`: the loops do not run and `f[0] = 0` is returned.
- `"ab"`: no two-character palindrome, so `f[1] = 1`.
- `"aab"`: best is `"aa"` + `"b"`, returning `1`.
- `"aaaa"`: the whole string is a palindrome and the answer is `0`.
- Two-character palindromes like `"aa"` read `g[i+1][i]` - the empty range, which is never written and stays `true`.
