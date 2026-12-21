This is the same counting problem as its easy version, but `n` can be `10^6`, so checking every window against every pattern entry is `O(n m)` and can reach `10^12` operations. The way out is to stop comparing windows: collapse `nums` into the array of adjacent signs, and the question becomes "how many times does `pattern` occur in this sign array", which KMP answers in linear time. The trap is to re-derive the signs for each window instead of building them once.

## Approach

- Build `signs` of length `n - 1`: `1` if `nums[i + 1] > nums[i]`, `0` if equal, `-1` otherwise. A window of `m + 1` elements matches if and only if its `m` signs equal `pattern`.
- Compute the prefix function `pi` of `pattern`: `pi[i]` is the length of the longest proper prefix of `pattern[:i+1]` that is also a suffix.
- Scan `signs` keeping `g`, the length of the pattern prefix currently matched. On a mismatch, fall back to `pi[g - 1]` until it matches or `g` is zero.
- Whenever `g == m`, a full occurrence ends: count it and fall back to `pi[m - 1]` so overlapping matches are still found.

```text
signs = length n - 1 array of compare(nums[i], nums[i + 1])

pi = [0] * m
g = 0
for i in 1 .. m - 1:
    while g > 0 and pattern[g] != pattern[i]:
        g = pi[g - 1]
    if pattern[g] == pattern[i]:
        g += 1
    pi[i] = g

ans = 0
g = 0
for i in 0 .. n - 2:
    while g > 0 and pattern[g] != signs[i]:
        g = pi[g - 1]
    if pattern[g] == signs[i]:
        g += 1
    if g == m:
        ans += 1
        g = pi[g - 1]
return ans
```

The invariant during the scan is that `g` is the length of the longest prefix of `pattern` that is a suffix of the signs processed so far. The fallback `g = pi[g - 1]` never skips a possible match because every shorter border of the matched prefix is exactly what `pi` encodes. When `g` reaches `m`, the last `m` signs equal `pattern`, i.e. one window matches; falling back afterwards allows a later occurrence that overlaps this one. Conversely, every matching window drives `g` to `m` at its final sign, so the count is exact. Building `signs` once is what makes this work: each window of `nums` corresponds to exactly one length-`m` slice of `signs`, with no recomputation.

## Complexity

- **Time:** `O(n + m)` - the sign array, the prefix function and the scan are each linear.
- **Space:** `O(n + m)` for `signs` and `pi` (the scan could stream the signs to use `O(m)`, but materializing them is simpler).

## Edge cases

- `m == n - 1`: the sign array has exactly the pattern's length, so there is one window.
- All equal values: every sign is `0`, matching an all-zero pattern everywhere.
- Overlapping occurrences, e.g. signs `1 1 1` with pattern `1 1`, are both counted thanks to the fallback.
- Strictly increasing then decreasing input mixes `1` and `-1` signs, handled uniformly.
- The pattern is always shorter than `nums`, so `signs` is never shorter than `pattern`.
