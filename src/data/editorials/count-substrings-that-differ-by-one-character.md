Given two strings `s` and `t`, count pairs of equal-length substrings - one from each - that differ in exactly one character position. Lengths are at most 100, so even a cubic scan is fine, but the naive trap is enumerating every substring pair: there are $O(n^2)$ substrings per string, so $O(n^4)$ pairs, and each comparison costs more.

## The key observation

Every valid pair has exactly one mismatch. Anchor on that mismatch: for positions $(i, j)$ with `s[i] != t[j]`, matching characters extend left and right. If $l$ equal characters sit immediately to the left and $r$ to the right, then any starting offset in $[0, l]$ and ending offset in $[0, r]$ gives an equal-length substring pair whose only difference is at $(i, j)$ - exactly $(l+1)(r+1)$ pairs. Each valid pair is counted once, at its unique mismatch.

## Approach

1. For every $(i, j)$ with `s[i] != t[j]`, extend left while characters match and both indices stay in bounds; do the same for the right.
2. Add `(l+1) * (r+1)` to the answer.
3. Return the total.

```text
ans = 0
for i in 0 .. len(s)-1:
    for j in 0 .. len(t)-1:
        if s[i] != t[j]:
            l = 0
            while i-l-1 >= 0 and j-l-1 >= 0 and s[i-l-1] == t[j-l-1]: l += 1
            r = 0
            while i+r+1 < len(s) and j+r+1 < len(t) and s[i+r+1] == t[j+r+1]: r += 1
            ans += (l + 1) * (r + 1)
return ans
```

For a fixed anchor, any counted pair shares that mismatch position, and the maximal left and right matching runs guarantee that every choice of offsets yields exactly one difference - no extra mismatch can sneak in, since all extended characters are equal. Different anchors give different mismatch positions, so no pair is counted twice. Conversely, every valid pair has a unique mismatch, and its left and right matching runs are prefixes of the maximal ones, so it is counted at that anchor. The sum is exact.

## Complexity

- **Time:** $O(|s| \cdot |t| \cdot (|s| + |t|))$ in the worst case, since each anchor may extend across both strings; with lengths at most 100 that is a few million steps.
- **Space:** $O(1)$ extra.

## Edge cases

- Identical strings: no mismatch anchors, answer `0`.
- No shared characters anywhere: no extension is possible, so each of the $|s||t|$ anchors contributes exactly 1.
- Very different lengths: extensions stop at the shorter string's boundary.
- Single-character strings: the answer is `1` if they differ, else `0`.
- Repeated characters: maximal runs still give the exact count of offsets.
