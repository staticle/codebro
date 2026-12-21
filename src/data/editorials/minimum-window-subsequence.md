Find the shortest contiguous window of `s1` that contains `s2` as a subsequence, breaking length ties by the leftmost start, and return the empty string if none exists. With $|s1|$ up to $2 \cdot 10^4$ and $|s2|$ up to 100, the naive trap is trying every start and greedily matching forward, which is $O(m^2 n)$ in the worst case; a count-based sliding window is also wrong, because a subsequence needs order, so when the leftmost matched character leaves the window there is no way to repair the match from counts alone.

## Approach

Dynamic programming over prefixes. Let `f[i][j]` be the largest 1-based start index of a window inside `s1[0..i-1]` that contains `s2[0..j-1]` as a subsequence, or 0 if no such window exists. This is the start of the shortest suffix window ending at or before `i`.

- `f` is `(m + 1) x (n + 1)`, zero-initialized.
- For `i = 1..m` and `j = 1..n`:
  - if `s1[i-1] == s2[j-1]`, match the new character as the last needed one: `f[i][j] = i` when `j == 1`, otherwise `f[i-1][j-1]`.
  - otherwise `f[i][j] = f[i-1][j]`.
- Scan `i = 1..m`; whenever `s1[i-1] == s2[n-1]` and `f[i][n] > 0`, the window `s1[f[i][n]-1 .. i-1]` is complete. Keep it only if its length `i - (f[i][n] - 1)` is strictly smaller than the best so far.
- Return the best window, or `""` if none was found.

```text
f = zeros(m + 1, n + 1)
for i in 1..m:
    for j in 1..n:
        if s1[i-1] == s2[j-1]:
            f[i][j] = i if j == 1 else f[i-1][j-1]
        else:
            f[i][j] = f[i-1][j]
best = m + 1, start = 0
for i in 1..m:
    if s1[i-1] == s2[n-1] and f[i][n] > 0:
        j = f[i][n] - 1
        if i - j < best:
            best = i - j, start = j
return "" if best > m else s1[start : start + best]
```

The invariant follows by induction on `i + j`. When the characters differ, using `i` as an intermediate match cannot move the window's start later, because the last needed character still matches where it did before; so the best window is the one from the previous row. When they match, matching `s2[j-1]` at `i` leaves `s2[0..j-2]` to be matched as late as possible before `i`, which is exactly `f[i-1][j-1]`; and this start is at least `f[i-1][j]`, since embedding a shorter prefix is never harder, so matching at `i` dominates. Taking the minimum over all finishing positions yields the shortest window, and the strict comparison keeps the first - hence leftmost - window among equal lengths.

## Complexity

- **Time:** $O(mn)$ - each table entry is computed in constant time.
- **Space:** $O(mn)$ for the table; rolling over rows (only row `i-1` is needed) reduces it to $O(n)$.

## Edge cases

- `s2` longer than `s1`: the table stays zero, returns `""`.
- No occurrence: returns `""`.
- `s2` is a single character: the first matching position wins, giving the leftmost one-character window.
- Repeated characters in both strings: the DP finds the shortest suffix, not the first greedy match.
- A window ending exactly at the last character is still considered by the final scan.
- `s2 == s1`: the whole string is returned.
- Equal-length windows: the leftmost is kept because the scan goes left to right and only a strictly shorter window replaces the best.
