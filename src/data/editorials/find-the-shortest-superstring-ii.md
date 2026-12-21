Given two strings, return a shortest string containing both as substrings. With lengths up to 100, trying all interleavings is exponential and pointless: the shortest answer is determined by the largest possible overlap between the two strings, and there are only two ways they can overlap.

## The key observation

If s1 occurs inside s2, s2 is the answer. Otherwise, in any superstring the occurrence of s1 either starts before the occurrence of s2 - then a suffix of s1 must match a prefix of s2 - or starts after it - then a suffix of s2 matches a prefix of s1. So the answer is the best of those two overlaps, or a plain concatenation when there is none, and a larger overlap always gives a shorter string.

## Approach

- Ensure s1 is the shorter string (swap if needed), with lengths m ≤ n.
- If s1 is a substring of s2, return s2 - the only case where s1 can sit strictly inside s2, away from both ends.
- For i from 0 to m-1 (candidate overlap m-i): if s2 starts with s1[i:], return s1[:i] + s2; if s2 ends with s1[:m-i], return s2 + s1[m-i:].
- If nothing matched, return s1 + s2.

```text
if len(s1) > len(s2): swap(s1, s2)
m, n = len(s1), len(s2)
if s1 in s2: return s2
for i in 0 .. m-1:
    if s2.startswith(s1[i:]): return s1[:i] + s2
    if s2.endswith(s1[:m-i]): return s2 + s1[m-i:]
return s1 + s2
```

The loop tries overlap lengths m, m-1, ..., 1, so the first hit is the largest overlap available - and since the result has length n + m - overlap, that is the shortest possible. Each returned string really contains both: containment is checked first, an overlap glues the non-overlapping tail of one string onto the other, and the fallback concatenation trivially contains both.

## Complexity

- **Time:** `O(m * n)` - m overlap checks, each comparing up to n characters.
- **Space:** `O(n + m)` for the returned string.

## Edge cases

- Identical strings: containment returns the string itself.
- One string contains the other: return the longer one.
- No overlap: plain concatenation.
- Full overlap at an end: handled by the i = 0 checks.
- Single characters: either they match (containment) or the answer is the two-character concatenation.
