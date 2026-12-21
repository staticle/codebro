Given a digit string `num`, count how many ways it can be split into a list of **positive** integers with no leading zeros that is **non-decreasing**. Return the count modulo `10^9 + 7`; `num.length` goes up to 3500.

The naive trap is a DP state `(position, value of the last number)`: the value space is exponential, since a part can be thousands of digits long. Even with the right state shape `(position, length of last part)`, comparing the two adjacent parts character by character on every transition costs `O(n^3)`, too slow at 3500.

## The key observation

Non-decreasing order is decided locally: each new part only has to be at least the previous one. If the previous part has length `j' < j` (and no leading zero), it is automatically smaller than any `j`-digit part. Only when `j' = j` is a real digit comparison needed - and a longest-common-prefix table of suffixes answers that in `O(1)`.

## Approach

Let `dp[i][j]` be the number of valid splits of the prefix `num[0..i)` whose last part has length **at most** `j` (a prefix sum over exact lengths). The exact-length term for `j` is:

- the last part `num[i-j..i)` must not start with `'0'`;
- its predecessor ends at `i - j`. If a predecessor of length `j` exists (`i >= 2j`) and `num[i-2j..i-j) <= num[i-j..i)`, take `dp[i-j][j]`;
- otherwise take `dp[i-j][min(j-1, i-j)]` - all splits whose previous last part is shorter;
- then `dp[i][j] = dp[i][j-1] + term`.

The comparison uses `lcp[a][b]`, the common-prefix length of the suffixes at `a` and `b`: if `lcp >= j` the parts are equal, otherwise compare `num[a + lcp]` with `num[b + lcp]`. The table is filled backwards in `O(n^2)`. `dp[0][0] = 1` and the answer is `dp[n][n]`.

```text
lcp[i][j] = (num[i] == num[j]) ? 1 + lcp[i+1][j+1] : 0     # filled backwards

cmp(i, j, k):           # is num[i..i+k) <= num[j..j+k)?
    x = lcp[i][j]
    return x >= k or num[i+x] >= num[j+x]

dp[0][0] = 1
for i in 1..n:
    for j in 1..i:
        v = 0
        if num[i-j] != '0':
            if i-j-j >= 0 and cmp(i-j, i-j-j, j):
                v = dp[i-j][j]
            else:
                v = dp[i-j][min(j-1, i-j)]
        dp[i][j] = (dp[i][j-1] + v) % MOD
return dp[n][n]
```

Invariant: `dp[i][j]` is the number of non-decreasing splits of the first `i` digits whose last part has length at most `j`. The exact-length term partitions such splits by the last part's length: a shorter predecessor is automatically smaller (positive, no leading zeros), and an equal-length one is kept only when the LCP comparison says it is `<=`. Adding `dp[i][j-1]` turns the recurrence into a prefix sum, and `dp[n][n]` covers every possible last length.

## Complexity

- **Time:** `O(n^2)` - the LCP table and the DP, constant work per cell.
- **Space:** `O(n^2)` for `lcp` and `dp` (about 12M entries each at `n = 3500`).

## Edge cases

- `num` starts with `'0'`: no split exists, answer 0.
- `num = "0"`: 0 - parts must be positive.
- `num = "7"`: 1 - the whole string as one number.
- All zeros: 0.
- Trailing zeros are fine inside a larger number, e.g. `"100"` can be `100`.
- Equal adjacent parts are allowed (`"11"` can be `1,1`): the comparison is `<=`, not `<`.
