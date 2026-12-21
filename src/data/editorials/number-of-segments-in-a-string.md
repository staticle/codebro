A segment is a maximal block of non-space characters, and we must count them. The naive trap is `s.split(' ').length`: leading, trailing and repeated spaces produce empty pieces that are not segments, so that count is wrong for almost every input with padding. Splitting on whitespace and dropping empty pieces fixes it, and a single scan does the same without allocating.

## Approach

Scan left to right and count the positions where a segment starts: a non-space character whose predecessor is either absent or a space. Every segment has exactly one such position - its first character - and every such position begins a distinct segment. In `" Hello  world "`, for instance, only the `H` and the `w` qualify.

```text
count = 0
for i from 0 to n - 1:
    if s[i] != ' ' and (i == 0 or s[i - 1] == ' '):
        count += 1
return count
```

The reference solutions express the same idea through the language's split: `s.split()` in Python, `s.split(/\s+/).filter(Boolean)` in JavaScript, and stream extraction in C++. With no argument, `split` breaks on whitespace and drops empty pieces, and since the constraints guarantee the only whitespace is the space character, those pieces are exactly the maximal non-space blocks - the same count as the scan.

## Complexity

- **Time:** $O(n)$ - one pass over the string.
- **Space:** $O(1)$ for the scan (the split-based versions use $O(n)$ for the pieces).

## Edge cases

- Empty string: 0.
- Only spaces, e.g. `" "` or `"    "`: 0.
- Leading or trailing spaces: `"  hello  "` is 1.
- Consecutive spaces between words: each gap still separates exactly two segments.
- Single spaces between letters, `"a b"`: 2 segments, not 3.
- No spaces at all: 1.
- Punctuation sticks to its word: `"Hello,"` is one segment.
