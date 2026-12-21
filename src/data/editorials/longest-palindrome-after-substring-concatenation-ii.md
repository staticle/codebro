Take a substring of `s`, then a substring of `t`, concatenate them, and return the longest palindrome length you can obtain. At `|s|, |t| <= 1000` the naive enumeration of all substring pairs is far too slow, and even hashing every candidate is unnecessary: the reference uses an `O(|s||t|)` longest-common-suffix DP combined with palindrome radii, which fits comfortably at one million cells. The trap is to search for the palindrome's center only inside one string - the best answer usually straddles the cut between the two chosen substrings.

## The key observation

Let `T = reverse(t)`. A palindrome `P = A + B` (with `A` from `s`, `B` from `t`) decomposes as `X + Q + reverse(X)`: `X` is a block that appears in `s` and whose reverse appears in `t` immediately after the cut, while `Q` is the unmatched middle, a palindrome contained in `s` just after `X` or in `t` just before `reverse(X)`. Both sides cannot keep unmatched characters, because the palindrome condition would make them match and `X` would be longer. So it suffices to combine, for every common block, the block itself with the best palindrome adjacent to it on either side.

## Approach

- `g1[i]`: length of the longest palindrome starting at `i` in `s`, computed by expanding around every odd and even center. `g2[j]` is the same on `T`.
- `f[i][j]`: the longest common suffix of `s[:i]` and `T[:j]`, a standard LCS-style table where `f[i][j] = f[i-1][j-1] + 1` when `s[i-1] == T[j-1]` and `0` otherwise.
- Seed the answer with `max(g1)` and `max(g2)` - the cases where one substring is empty.
- For every match of length `k = f[i][j]`, `X = s[i-k..i-1]` equals `T[j-k..j-1] = reverse(t[n-j..n-j+k-1])`, so `X + reverse(X)` is a palindrome. Insert `g1[i]` after `X` in `s` or `g2[j]` before `reverse(X)` in `t`, giving `2k + g1[i]` and `2k + g2[j]` (dropping the term at the end of a string).

```text
g1 = palindrome-start lengths of s
T = reverse(t)
g2 = palindrome-start lengths of T
ans = max(max(g1), max(g2))
f = (|s|+1) x (|T|+1) zeros
for i = 1 .. |s|:
    for j = 1 .. |T|:
        if s[i-1] == T[j-1]:
            f[i][j] = f[i-1][j-1] + 1
            k = f[i][j]
            if i < |s|: ans = max(ans, 2*k + g1[i])
            if j < |T|: ans = max(ans, 2*k + g2[j])
return ans
```

Each candidate is achievable: `A = X + Q` and `B = reverse(X)` when `Q` comes from `s`, or `A = X` and `B = Q + reverse(X)` when it comes from `t`, with `X Q reverse(X)` a palindrome since `Q` is. For the converse, take any valid palindrome `A + B` and decompose it around the cut as above; the DP match at the end of `X` is at least `|X|` and the radius is at least `|Q|`, so the algorithm's answer is at least `|A| + |B|`. Hence it equals the optimum.

## Complexity

- **Time:** `O(|s|^2 + |t|^2 + |s||t|)` - center expansion is quadratic, the DP is one pass over the table.
- **Space:** `O(|s||t|)` for the DP table (the radii are linear).

## Edge cases

- One string much shorter: matches are limited by the shorter side; an end-of-string term becomes `0`.
- No common character between `s` and `T`: the answer is a palindrome inside one string.
- `j = |T|` or `i = |s|`: the middle is empty and only `2k` is added.
- Worst case `1000 x 1000`: about `10^6` cells, well within limits; use integer rows, not objects, to keep memory small.
