Return whether `s` and `t` are exactly one edit apart: one insertion, one deletion, or one replacement. Lengths reach $10^4$, so the `O(mn)` edit-distance DP is unnecessary. The trap is that "at most one edit" is not the question: two identical strings have distance 0 and must return `false`, because the problem requires exactly one edit.

## The key observation

A single edit can only do one of three things: make the strings differ in length by one (insert or delete), or keep the length and change one character (replace). In every case the strings agree on a prefix, then one position decides everything, and the remaining suffixes must match exactly.

## Approach

First make `s` the longer string, swapping if needed, so `m = len(s) >= n = len(t)`. If `m - n > 1`, return false immediately. Then scan the first `n` characters:

- At the first mismatch, if `m == n`, the only possible edit is a replacement: skip one character in both and require the remaining suffixes to be equal.
- At the first mismatch with `m == n + 1`, the only possible edit is a deletion from `s` (equivalently an insertion into `t`): skip `s[i]` and require `s[i+1:] == t[i:]`.
- If no mismatch occurs in the first `n` characters, `t` is a prefix of `s`; the strings are one edit apart exactly when `m == n + 1`. If `m == n` they are identical, which is zero edits, so return false.

```text
if len(s) < len(t):
    return isOneEditDistance(t, s)
m = len(s)
n = len(t)
if m - n > 1:
    return false
for i from 0 to n - 1:
    if s[i] != t[i]:
        if m == n:
            return s[i+1:] == t[i+1:]
        return s[i+1:] == t[i:]
return m == n + 1
```

Correctness: if an edit exists, the prefix before the edited position matches, so the first mismatch is at or after the edit; at the first mismatch the edit must be exactly there, and the suffix check verifies the rest. Conversely, each successful branch exhibits the edit: replace `s[i]`, delete `s[i]`, or keep the extra last character. The final `m == n + 1` covers an insertion at the end, while equal lengths with no mismatch are rejected.

## Complexity

- **Time:** `O(n)` - one scan plus one suffix comparison.
- **Space:** `O(n)` for the suffix slices in the reference; `O(1)` with index-by-index comparison.

## Edge cases

- Both empty: returns `false` (zero edits).
- `""` and `"a"`: returns `true` after the swap.
- Length difference greater than one: `false` immediately.
- Identical strings: `false`, since zero edits is not one.
- Difference only in the last character with equal lengths: replacement, `true`.
- One string is a prefix of the other plus one character: `true`.
