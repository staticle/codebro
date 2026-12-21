The pattern has two wildcards:

- `.` matches exactly one arbitrary character.
- `*` matches **zero or more copies of the element before it** - it is a quantifier on its predecessor, not a wildcard by itself.

That second rule is what makes the naive scan fail. `a*` may consume no characters at all, so when you see `a*` there are two independent choices: skip the pair entirely, or consume one `a` and stay on the same `a*` (allowing another). `.*` combines both: it can match anything, including the empty string.

The natural state is a pair of indices `(i, j)`: "does `s[i..]` match `p[j..]`?" There are at most `(m+1)(n+1)` such questions, which suggests dynamic programming from the end of both strings.

## Approach

Let `dp[i][j]` mean `s[i..]` matches `p[j..]`. The base case `dp[m][n] = true` and `dp[i][n] = false` for `i < m` (a non-empty remainder cannot match an empty pattern).

For `i` from `m` down to `0` and `j` from `n-1` down to `0`:

- `first = i < m and (s[i] == p[j] or p[j] == '.')`.
- If `p[j+1]` is `*`:
  - `dp[i][j] = dp[i][j+2] or (first and dp[i+1][j])`
  - the left branch uses zero copies; the right consumes one character and keeps the star available.
- Otherwise: `dp[i][j] = first and dp[i+1][j+1]`.

Filling from the end is what makes the dependencies available: both `dp[i][j+2]` and `dp[i+1][j]` are already computed.

```text
dp = (m+1) x (n+1) table of false
dp[m][n] = true
for i from m down to 0:
    for j from n-1 down to 0:
        first = i < m and (s[i] == p[j] or p[j] == '.')
        if j + 1 < n and p[j+1] == '*':
            dp[i][j] = dp[i][j+2] or (first and dp[i+1][j])
        else:
            dp[i][j] = first and dp[i+1][j+1]
return dp[0][0]
```

By induction on the distance to `(m, n)`:

- Without a star, the first characters must match and the rest must match - exactly the `and` case.
- With a star, either the star consumes nothing (`j+2`) or it consumes the current character and may consume more (`i+1, j`). These are the only two possibilities, and the recursion covers both.

The base cases encode the definition: an empty remaining pattern matches only an empty remaining string. Since every entry depends only on entries closer to the base case, the table is correct bottom-up.

## Complexity

- **Time:** `O(mn)` states, `O(1)` work per state.
- **Space:** `O(mn)`; two rows are enough because each row depends only on the next one and on two cells to the right in the current row.

## Edge cases

- `s = "aa", p = "a*"`: the star can consume both `a`s.
- `s = "ab", p = ".*"`: `.` consumes `a`, the star then repeats consuming `b`.
- `s = "aab", p = "c*a*b"`: `c*` and `a*` can both match empty.
- A pattern ending in `*` never indexes past the end thanks to the `j + 1 < n` guard.
