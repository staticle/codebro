Decide whether `s`, made of `(`, `)` and `*`, can be balanced when every `*` independently becomes `(`, `)` or empty. The length is at most 100, but trying all $3^{\#*}$ interpretations is exponential. The naive trap is a single counter: treating `*` as `(` breaks on `(*)`, treating it as `)` breaks on `(*))`, and greedily deciding per star fails without lookahead. The reference uses interval DP.

## Approach

Let `dp[i][j]` mean that `s[i..j]` can be fully matched. For a one-character interval the only valid case is `*`, interpreted as empty. For longer intervals, `s[i..j]` is valid when either:

- the ends pair - `s[i]` is `(` or `*`, `s[j]` is `)` or `*` - and the inside is empty or valid (`i + 1 == j` or `dp[i+1][j-1]`), or
- the interval splits into two valid parts: some `k` with `dp[i][k]` and `dp[k+1][j]`.

Fill by decreasing `i` and increasing `j`, and return `dp[0][n-1]`.

```text
for i in 0 .. n-1:
    dp[i][i] = (s[i] == "*")
for i in n-2 down to 0:
    for j in i+1 .. n-1:
        dp[i][j] = (s[i] is "(" or "*") and (s[j] is ")" or "*")
                   and (i + 1 == j or dp[i+1][j-1])
        for k in i .. j-1:
            if dp[i][k] and dp[k+1][j]:
                dp[i][j] = true
                break
return dp[0][n-1]
```

Take any valid interpretation of `s[i..j]`. The first character is either empty (only possible for `*`, covered by the split at `k = i` since `dp[i][i]` is true), or an opening bracket matched with some closing position `p`. If `p == j`, the ends pair and the inside must be valid - the first case. If `p < j`, the prefix `s[i..p]` and suffix `s[p+1..j]` are each balanced - the split case. Conversely, both cases explicitly concatenate valid interpretations, so every `dp` entry marked true is realizable. Induction on the interval length proves the DP exact.

## Complexity

- **Time:** `O(n^3)` - `O(n^2)` intervals, each trying `O(n)` split points.
- **Space:** `O(n^2)` for the table.

With `n <= 100` this is at most about a million steps.

## Edge cases

- A single `*`: true (empty).
- A single `(` or `)`: false.
- Odd length can still be valid, e.g. `(*)`, because stars may be empty.
- All stars: true.
- `((*`: false, one opening is left unmatched.
- `*))`: false.
- `(*))`: true, with `*` as `(`.
