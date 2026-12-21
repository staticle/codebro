Given a string `s` and a list of inclusive ranges `queries`, return, for each range, the number of substrings of that window whose first and last characters are equal. Both `s.length` and the number of queries reach `3 * 10^4`, so rescanning every window per query is `O(n q)` - roughly `9 * 10^8` character checks, the naive trap. The right view is combinatorial: a same-end substring is determined by its two equal endpoints.

## The key observation

A same-end substring is either a single character, or it is uniquely determined by a pair of distinct equal characters `i < j`: it is exactly `s[i..j]`. So if a character `c` occurs `x` times in the window, it contributes:

- `x` singletons,
- `C(x, 2)` substrings with two distinct equal endpoints.

The total is `x(x+1)/2` per character; the reference starts from the window length `t` and adds `x(x-1)/2` per letter. No substring is counted twice, because each one has a unique first and last position.

## Approach

Precompute prefix counts: `prefix[c][i]` is the number of occurrences of `c` in `s[0..i-1]`, with `prefix[c][0] = 0`. Each query is then `O(26)` work: `x = prefix[c][r+1] - prefix[c][l]`.

```text
prefix[c][i] = occurrences of c in s[0 .. i-1]   for every c and i
ans = []
for (l, r) in queries:
    t = r - l + 1
    for c in 'a' .. 'z':
        x = prefix[c][r+1] - prefix[c][l]
        t += x * (x - 1) / 2
    ans.push(t)
return ans
```

For a fixed character, its `x` occurrences contribute one singleton each and one substring per unordered pair of occurrences: the pair's outer positions define a valid substring with equal ends, and every same-end substring of length at least two yields exactly one such pair. Summing over the 26 characters partitions the substrings by their end character, so the per-query total is exact.

## Complexity

- **Time:** `O(26 n)` preprocessing plus `O(26 q)` for the queries - `O(n + q)` with a constant alphabet.
- **Space:** `O(26 n) = O(n)` for the prefix table.

## Edge cases

- Query with `l == r`: answer 1, the single character.
- Window of all distinct letters: the answer equals the window length.
- Window of one repeated letter: `t(t+1)/2`.
- Maximum window size (`n = 3 * 10^4`): `30000 * 30001 / 2 = 450015000`, which still fits in a signed 32-bit integer.
- The index-0 prefix row being empty keeps the `r + 1` indexing uniform for every query.
- Single-character alphabet: every substring is same-end.
