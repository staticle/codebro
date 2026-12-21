We are given strings `s` and `t` and may delete any characters of `t`. Deleting nothing scores `0`; otherwise the score is `right - left + 1`, the span from the leftmost to the rightmost deleted index. We want the minimum score that makes `t` a subsequence of `s`. Both strings can have 10^5 characters, so enumerating deletion sets is hopeless and rechecking each candidate window is the naive trap.

The score only depends on the span of the deletions, and deleting every character inside that span is never worse, so an optimal solution deletes one contiguous window `t[k .. k+x-1]` and keeps the prefix `t[0 .. k-1]` and the suffix `t[k+x .. n-1]`.

## The key observation

A window of length `x` at position `k` is feasible exactly when the kept prefix can be embedded in `s` ending strictly before the kept suffix starts. Two greedy scans give the extreme embeddings needed to test this in `O(1)` per `k`: `f[j]` is the earliest index in `s` where `t[0..j]` can end, and `g[j]` is the latest index where `t[j..]` can start.

## Approach

- Scan `s` left to right matching `t` as a prefix; record `f[j]` when `t[j]` is matched. Unmatched entries stay at infinity.
- Scan `s` right to left matching `t` as a suffix; record `g[j]` when `t[j]` is matched. Unmatched entries stay at `-1`.
- For a candidate window length `x`, try every `k` from `0` to `n-1`: take `l = f[k-1]` (or `-1` when `k = 0`) and `r = g[k+x]` (or `m` when `k+x = n`). The window works if `l < r`.
- `check(x)` is monotone - a longer window keeps a shorter prefix and suffix - so binary search the smallest `x` in `[0, n]` with `check(x)` true.

```text
f = [inf] * n, g = [-1] * n
i = j = 0
while i < m and j < n:
    if s[i] == t[j]: f[j] = i; j += 1
    i += 1
i = m - 1, j = n - 1
while i >= 0 and j >= 0:
    if s[i] == t[j]: g[j] = i; j -= 1
    i -= 1

check(x):
    for k = 0 .. n-1:
        l = f[k-1] if k > 0 else -1
        r = g[k+x] if k+x < n else m
        if l < r: return true
    return false

return smallest x in [0, n] with check(x)
```

The greedy prefix scan produces the earliest possible end for every prefix: if some embedding of `t[0..j]` ends at `l'`, the greedy match ends no later than `l'`. Symmetrically, `g[j]` is the latest possible start of `t[j..]`. If `f[k-1] < g[k+x]`, the prefix and suffix occupy disjoint, correctly ordered ranges, so `t` with the window removed is a subsequence. Conversely, any working placement has prefix end `l'` and suffix start `r'` with `f[k-1] <= l' < r' <= g[k+x]`, so the test accepts. The binary search therefore returns the minimum feasible window length.

## Complexity

- **Time:** `O(m + n + n log n)` - two linear scans, then `O(log n)` checks of `O(n)` each.
- **Space:** `O(n)` for the two arrays.

## Edge cases

- `t` is already a subsequence of `s`: `check(0)` succeeds and the answer is `0`.
- No character of `t` can be matched: only `x = n` works, deleting all of `t`.
- Deleting a prefix window (`k = 0`) uses `f[-1] = -1`.
- Deleting a suffix window (`k + x = n`) uses `g[n] = m`.
- Repeated letters: the earliest/latest embeddings make the feasibility test exact.
