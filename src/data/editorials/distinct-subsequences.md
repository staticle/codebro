We want the number of ways to delete characters from `s` so that what remains is exactly `t`. The subtlety is that the answer counts index choices, not distinct resulting strings: if `s` contains the same letter at two positions, matching `t` at either one is a different subsequence. Enumerating subsequences is exponential, and greedily matching `t` left to right finds one embedding, not all of them.

## Approach

Let `f[i][j]` be the number of subsequences of the prefix `s[0..i)` that equal `t[0..j)`. The empty target has exactly one match - take nothing - so `f[i][0] = 1` for every `i`, while `f[0][j] = 0` for `j > 0` because a non-empty target cannot be built from nothing.

For `i, j >= 1`, look at the last character of the current `s` prefix, `s[i-1]`. Every matching subsequence either skips it (`f[i-1][j]` ways) or uses it as the final character of `t`. The second option exists only when `s[i-1] == t[j-1]`, and then the remaining prefix must match `t[0..j-1)` using `s[0..i-1)`, contributing `f[i-1][j-1]`. The two cases are disjoint, so they add.

The answer is `f[m][n]`.

```text
f = (m + 1) x (n + 1) table of zeros
for i in 0..m:
    f[i][0] = 1
for i in 1..m:
    for j in 1..n:
        f[i][j] = f[i-1][j]              # do not use s[i-1]
        if s[i-1] == t[j-1]:
            f[i][j] += f[i-1][j-1]       # use s[i-1] as t[j-1]
return f[m][n]
```

Induct on `i + j`. The base row and column are correct by definition. For the step, take any subsequence counted by `f[i][j]`: either its last chosen index is below `i-1` (counted by the skip term) or it is exactly `i-1`, in which case `s[i-1] == t[j-1]` and dropping that last pair leaves a subsequence counted by `f[i-1][j-1]`. This is a bijection, so the sum is exact.

## Complexity

- **Time:** `O(mn)` - one constant-time transition per cell.
- **Space:** `O(mn)` for the table; only the previous row is read, so a rolling `O(n)` array works too.

## Edge cases

- `t` longer than `s`: the cells beyond `s`'s length stay zero, answer `0`.
- `s == t`: exactly one subsequence.
- Repeated letters, as in `s = "rabbbit"`, `t = "rabbit"`: each extra `b` multiplies the choices, giving `3`.
- `t` of length 1: the answer is the number of occurrences of that character in `s`.
- The statement guarantees the answer fits a 32-bit signed integer, but intermediate counts never exceed the final one here, since every cell is a sum of disjoint contributions.
