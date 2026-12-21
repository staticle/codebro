Decide whether `s` can be split into three non-empty palindromic parts, with `n <= 2000`. The naive trap is checking every split pair against an `O(n)` palindrome test, which is `O(n^3)` - about `8 * 10^9` character comparisons at the limit - or searching partitions recursively, which explodes on strings like `aaaa...`. Palindromicity of all substrings can be precomputed once in `O(n^2)`, after which the split check is a simple triple test.

## Approach

Build a table `f[i][j]` meaning `s[i..j]` is a palindrome, initialized to true so that empty and single-character interiors are handled. Iterate `i` from `n-1` down to `0` and `j` from `i+1` up to `n-1`:

`f[i][j] = s[i] == s[j] and (i+1 == j or f[i+1][j-1])`

Because `i` decreases and `j` increases, the inner interval `[i+1, j-1]` is always already computed.

Then try every split `0 <= i < j < n-1` and return true if `f[0][i] and f[i+1][j] and f[j+1][n-1]`. If none works, return false.

```text
n = len(s)
f = n x n table of true
for i = n-1 down to 0:
    for j = i+1 .. n-1:
        f[i][j] = s[i] == s[j] and (i+1 == j or f[i+1][j-1])
for i = 0 .. n-3:
    for j = i+1 .. n-2:
        if f[0][i] and f[i+1][j] and f[j+1][n-1]:
            return true
return false
```

The recurrence is the standard characterization: a one-character substring is a palindrome, and a longer one is a palindrome exactly when its end characters agree and its interior is. Induction on length is valid because the interior is strictly shorter and computed earlier. The split loops enumerate every pair `(i, j)` with `i < j` and both outer parts non-empty, and the three parts `[0..i]`, `[i+1..j]`, `[j+1..n-1]` are exactly a partition of `s` into three non-empty pieces. So true is returned exactly when such a palindromic partition exists.

## Complexity

- **Time:** `O(n^2)` - the table has `n^2/2` entries and the split scan is another `O(n^2)`.
- **Space:** `O(n^2)` for the table.

## Edge cases

- `n = 3`: the only split is `i = 0, j = 1`; `"aba"` is true and `"abc"` is false.
- All identical characters: true for any `n >= 3`.
- A palindrome that cannot be split into three palindromes, e.g. `"abcba"`: false.
- The diagonal `f[i][i]` and entries with `i > j` stay true, which the length-2 case relies on.
- The Python reference reads `f[j+1][-1]`, which is `f[j+1][n-1]` and is valid because `j <= n-2`.
