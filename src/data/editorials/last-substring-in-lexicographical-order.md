We need the lexicographically largest substring of `s`. The first simplification is that it is always a suffix: any substring is a prefix of the suffix starting at the same position, and a proper prefix is never larger than the full string. So the task is to find the start of the maximum suffix. Comparing every pair of suffixes costs $O(n^2)$ at $n = 4 \cdot 10^5$; the reference uses the two-pointer maximum-suffix scan, which is linear.

## Approach

Keep three indices: `i` is the best start found so far, `j` is the challenger, and `k` counts how many characters they have matched. While `j + k` is in range, compare `s[i+k]` with `s[j+k]`:

- Equal: extend the match, `k += 1`.
- `s[i+k] < s[j+k]`: `i` loses. Every start in `[i, i+k]` is also beaten - a start `i+d` matches `j+d` for `k-d` characters and then loses on the same mismatch - so jump to `i = i+k+1`, reset `k`, and keep `j` ahead of `i` (if `i >= j`, set `j = i+1`).
- `s[i+k] > s[j+k]`: `j` loses together with `j+1 .. j+k` by the symmetric argument, so `j = j+k+1` and `k = 0`.

When `j + k` reaches `n`, no later start can beat `i`, so `s[i:]` is the answer.

```text
i = 0; j = 1; k = 0
while j + k < n:
    if s[i+k] == s[j+k]:
        k += 1
    else if s[i+k] < s[j+k]:
        i = i + k + 1
        k = 0
        if i >= j: j = i + 1
    else:
        j = j + k + 1
        k = 0
return s[i:]
```

Invariant: every start before `i` is eliminated, and `i` is the best start among those examined. On a mismatch after `k` equal characters, for every `d` in `[0, k]` the suffixes at `i+d` and `j+d` agree for `k-d` characters and then differ with the same ordering, so the loser's whole block can be discarded; the jumps skip exactly those starts. Equal characters eliminate nothing, they only enlarge the matched prefix. Since `i` and `j` only move forward and `k` resets on each mismatch, the scan ends with `i` the only surviving candidate - the start of the maximum suffix.

## Complexity

- **Time:** $O(n)$ - each step either increases `k` or advances `i` or `j` past `k+1` positions, so total work is linear.
- **Space:** $O(1)$ beyond the returned slice.

## Edge cases

- `"aaaa"`: comparisons stay equal until `j + k = n`, returning the whole string.
- A single character returns itself.
- `"abab"`: `b` beats `a`, then `bab` is returned.
- Rotated patterns: the index updates guarantee progress, so the loop cannot spin.
- The answer can start at 0 when `s` begins with its largest character.
