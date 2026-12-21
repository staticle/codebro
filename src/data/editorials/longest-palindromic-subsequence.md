Find the length of the longest palindromic subsequence of `s` - a palindrome obtained by deleting characters, not necessarily a contiguous block. The distinction matters: in `"bbbab"` the longest palindromic substring has length 3, but the longest palindromic subsequence is `"bbbb"`, length 4. The naive traps are enumerating all $2^n$ subsequences checking each for palindromicity, and plain recursion over the interval definition, which revisits the same intervals exponentially often.

## The key observation

Look at the two endpoints of an interval `s[i..j]`. If they are equal, they can be used together: take the best palindrome inside `s[i+1..j-1]` and wrap it, gaining 2. If they differ, no palindrome uses both endpoints, so the optimum must omit at least one of them - it is the better of dropping `i` and dropping `j`. A single character is a palindrome of length 1, so

$$f(i,j) = \begin{cases} 1 & i = j \\ f(i+1,j-1) + 2 & s[i] = s[j] \\ \max(f(i+1,j), f(i,j-1)) & s[i] \ne s[j] \end{cases}$$

## Approach

The reference solution fills an interval table bottom-up:

- Create an `n x n` table of zeros and set the diagonal to 1.
- Iterate `i` from `n - 1` down to 0, and `j` from `i + 1` up to `n - 1`, applying the recurrence.
- Return `f[0][n-1]`.

```text
n = len(s)
f = n x n table of zeros
for i in 0..n - 1:
    f[i][i] = 1
for i from n - 1 down to 0:
    for j from i + 1 to n - 1:
        if s[i] == s[j]:
            f[i][j] = f[i + 1][j - 1] + 2
        else:
            f[i][j] = max(f[i + 1][j], f[i][j - 1])
return f[0][n - 1]
```

The invariant is that `f[i][j]` equals the longest palindromic subsequence length of `s[i..j]`. The iteration order guarantees every shorter interval the recurrence reads - `[i+1, j-1]`, `[i+1, j]`, `[i, j-1]` - is already filled. When `s[i] == s[j]`, an optimal palindrome can always be rearranged to use both endpoints (exchange argument), so wrapping is never worse. When they differ, every palindrome omits at least one endpoint, and the maximum of the two shorter intervals is exactly the best of those. The base diagonal is the single-character case, and for adjacent equal characters `f[i+1][i]` is an untouched zero, giving the correct 2.

## Complexity

- **Time:** `O(n^2)` - one constant-time recurrence per interval.
- **Space:** `O(n^2)` for the table; rolling two rows would need only `O(n)`.

## Edge cases

- `n = 1`: returns 1 from the diagonal.
- All characters equal: returns `n`.
- All characters distinct: returns 1.
- Adjacent equal characters: handled by the zero-filled `f[i+1][i]`.
- `n = 1000`: about $10^6$ table entries, within limits.
