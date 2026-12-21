Given `s` and `t`, decide whether `s` is a subsequence of `t`: its characters appear in order, not necessarily contiguously. The constraint that matters is order, not adjacency - `"ace"` is a subsequence of `"abcde"`. The naive traps are treating it as a substring search (`t.includes(s)`), or reaching for LCS-style DP, which is $O(|s||t|)$ for a question that needs only a linear scan.

## Approach

Two pointers, one per string:

- `i` indexes `s`, `j` indexes `t`.
- While both are in bounds: if `s[i] == t[j]`, the current character is matched, so advance `i`.
- Always advance `j`, because a character of `t` that does not match is skipped.
- Return `i == |s|` - true iff every character of `s` was matched.

```text
i = 0; j = 0
while i < len(s) and j < len(t):
    if s[i] == t[j]: i += 1
    j += 1
return i == len(s)
```

Greedy matching is optimal: pairing `s[i]` with the earliest possible occurrence in `t` leaves the largest suffix of `t` for the remaining characters, so if any embedding exists, this one finds it. The invariant is that `s[0..i-1]` is a subsequence of `t[0..j-1]` before every iteration; matching extends it by one, and skipping `t[j]` cannot destroy it. At the end, `i = |s|` means all of `s` was embedded; if `j` ran out first with `i < |s|`, no occurrence of `s[i]` remains, so no embedding exists.

For the follow-up of many queries against one `t`, the greedy scan is the wrong tool: precompute, for every position and letter, the next occurrence index (or keep sorted position lists per letter and binary search). Each query then costs $O(|s|)$ with the table, or $O(|s| \log |t|)$ with binary search, instead of $O(|t|)$.

## Complexity

- **Time:** $O(|s| + |t|)$ - each pointer moves forward only.
- **Space:** $O(1)$ - two indices.

## Edge cases

- `s = ""`: vacuously true.
- `t = ""` with non-empty `s`: false.
- `s == t`: true, every character matches in order.
- `"axc"` in `"ahbgdc"`: false - `x` forces `j` past the end.
- Repeated letters: greedy consumes the earliest suitable occurrence, which is always safe.
- Characters of `t` after the last match: simply never visited.
