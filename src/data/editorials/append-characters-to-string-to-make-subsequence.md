Given strings `s` and `t`, return the fewest characters that must be appended to the end of `s` so that `t` becomes a subsequence of `s`. Both strings can have length $10^5$. The naive traps are treating this as a substring search (order matters but characters may be skipped) or running a full LCS dynamic program, which is quadratic in time and memory. The answer actually depends only on how much of `t` is already matched, in order, inside `s`.

## The key observation

Scan `s` once with a pointer `j` into `t`, advancing `j` whenever the current character of `s` equals `t[j]`. When the scan ends, `j` is the length of the longest prefix of `t` that is a subsequence of `s`. Any appended suffix must supply the rest of `t`, so `len(t) - j` characters are necessary, and appending exactly `t[j:]` makes them sufficient. Greedy earliest matching is optimal: if `t[j]` can be matched at the current position of `s`, matching it there never hurts, because everything a later occurrence could match is still available afterward.

## Approach

The reference keeps one pointer and walks `s`:

```text
n = len(t)
j = 0
for c in s:
    if j < n and c == t[j]:
        j += 1
return n - j
```

The `j < n` guard stops indexing once `t` is fully matched; the remaining characters of `s` are irrelevant. The C++ variant adds the same guard to its loop condition and exits early.

The invariant is that after processing a prefix of `s`, `j` is the length of the longest prefix of `t` that is a subsequence of that prefix of `s`. Initially `j = 0`. If `c == t[j]`, the match extends the prefix by one, and no longer prefix was possible before because `j` was maximal. If `c` differs, the longest matchable prefix cannot grow using `c` as the next needed character, so `j` is unchanged. At the end, `t[j:]` is exactly the unmatched suffix and must be appended; fewer characters cannot work since the already-matched prefix is maximal.

## Complexity

- **Time:** $O(|s|)$ - each character of `s` is examined once and `t` is only indexed.
- **Space:** $O(1)$ extra - a single pointer.

## Edge cases

- `t` is already a subsequence of `s` - returns `0`.
- No character of `t` matches - returns `len(t)`.
- `s` is much shorter than `t` - at most `len(s)` characters advance the pointer, so most of `t` is appended.
- Repeated letters in `t` - the pointer consumes them one at a time in order.
- Interleaved extra characters in `s` - skipped without cost.
- Once `j` reaches `len(t)`, further characters of `s` change nothing.
