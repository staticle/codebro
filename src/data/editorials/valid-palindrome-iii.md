Given a string `s` of up to 1000 lowercase letters and an integer `k`, decide whether deleting at most `k` characters can turn `s` into a palindrome. Enumerating deletion subsets is $2^n$ - hopeless. A second trap is reading `k` as exact: a string that is already a palindrome qualifies with zero deletions, and deleting fewer than `k` is always allowed.

## The key observation

The minimum number of deletions is `n - L`, where `L` is the length of the longest palindromic subsequence: deleting everything outside an LPS leaves a palindrome, and any palindrome left after deletions is a palindromic subsequence. So the answer is yes exactly when `L >= n - k`, equivalently `L + k >= n`.

## Approach

Compute LPS lengths for every interval with an `n × n` table `f`, where `f[i][j]` is the LPS length of `s[i..j]`. A single character has `f[i][i] = 1`. Fill by decreasing `i` and increasing `j` so shorter intervals are ready first: if `s[i] == s[j]`, wrap both ends around the inner interval, `f[i][j] = f[i+1][j-1] + 2`; otherwise drop one end, `f[i][j] = max(f[i+1][j], f[i][j-1])`. Since only the full-string condition matters, return true as soon as any interval satisfies `f[i][j] + k >= n`; if the loops finish, return false.

```text
n = len(s)
f = n x n table of zeros
for i = 0 .. n-1: f[i][i] = 1
for i = n-2 down to 0:
    for j = i+1 .. n-1:
        if s[i] == s[j]:
            f[i][j] = f[i+1][j-1] + 2
        else:
            f[i][j] = max(f[i+1][j], f[i][j-1])
        if f[i][j] + k >= n:
            return true
return false
```

The recurrence is the standard LPS one. If `s[i] == s[j]`, an optimal palindromic subsequence can use both ends around an LPS of the inner interval, and nothing beats that: a subsequence using both ends has an inner part of length at most `f[i+1][j-1]`, while one missing an end lies in a subinterval whose LPS exceeds the inner one by at most 1. If `s[i] != s[j]`, no palindrome uses both ends, so it lies entirely in `s[i+1..j]` or `s[i..j-1]`, and the maximum is exact. By the observation, `f[i][j] + k >= n` means at most `k` deletions suffice, so the early return is safe; exhausting the table means no interval, including the whole string, qualified.

## Complexity

- **Time:** `O(n^2)` - each of the `n(n-1)/2` intervals is computed once in constant time, and the early exit only shortens the work.
- **Space:** `O(n^2)` for the table. Two rolling rows would reduce it to `O(n)`, but at `n = 1000` the full table is not a concern.

## Edge cases

- `k >= n`: delete everything, leaving the empty palindrome; the condition fires as soon as an interval of length 2 is processed.
- Already a palindrome: true for any `k >= 1`, and the DP records the full length.
- One character: already a palindrome with zero deletions; the loop only fills intervals of length two or more, so the early-exit test never sees it.
- `"abc"` with `k = 1`: the LPS is 1, two deletions are needed, false.
- Repeated characters: an interval of equal characters reaches `f[i][j] = j - i + 1`.
- Mismatched ends with a long inner palindrome: the `max` branch keeps both options.
