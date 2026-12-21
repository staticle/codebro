Find the first position where `needle` occurs inside `haystack`, or `-1`. The subtle word is **first**: overlapping candidates must be tried in order, so a mismatch does not let you skip the whole matched prefix - it may contain the start of the real match.

Example: `haystack = "aaab"`, `needle = "aab"`. Comparing at index 0 matches `aa` then fails on `b` vs `a`. The answer starts at index 1, inside the failed comparison.

## Approach 1: brute force

For every start `i`, compare `needle[j]` with `haystack[i + j]` for `j = 0..m-1`. On mismatch, advance `i` by **one**, not by `j`. Worst case `O(nm)` - for example `"aaaa...a"` against `"aaaa...ab"` - which the constraints (`10^4` each) leave borderline.

## Approach 2: KMP

The prefix function removes that repeated work. For each prefix of `needle`, `lps[i]` is the length of the longest proper prefix that is also a suffix of `needle[0..i]`.

When a mismatch happens after matching `j` characters, the last `lps[j-1]` matched characters are also a prefix of `needle`, so they can be kept and only the rest retried:

```text
needle = "aab"    lps = [0, 1, 0]
```

Matching `"aa"` of `"aaab"` then failing on `b` vs `a` lets `j` fall back to `lps[1] = 1` - the second `a` is still a valid prefix - without moving `i` backwards.

```text
buildLps(pattern):
    lps[0] = 0
    length = 0
    for i from 1 to m - 1:
        while length > 0 and pattern[i] != pattern[length]:
            length = lps[length - 1]
        if pattern[i] == pattern[length]:
            length += 1
        lps[i] = length

search(haystack, needle):
    lps = buildLps(needle)
    j = 0
    for i from 0 to n - 1:
        while j > 0 and haystack[i] != needle[j]:
            j = lps[j - 1]
        if haystack[i] == needle[j]:
            j += 1
        if j == m:
            return i - m + 1
    return -1
```

## Why KMP is correct

Invariant: after processing `haystack[0..i]`, `j` is the length of the longest prefix of `needle` that is a suffix of what was read. The `while` fallback preserves that property (the `lps` chain enumerates exactly the shorter candidate prefixes), and the increment extends it. When `j` reaches `m`, the whole needle has matched ending at `i`.

## Complexity

- **Brute force:** `O(nm)` time, `O(1)` space.
- **KMP:** `O(n + m)` time, `O(m)` space for the prefix table. The total work is linear because `i` only increases and `j` is amortized over its increases.

## Edge cases

- `needle` longer than `haystack`: `-1`.
- Empty `needle`: conventionally `0` (the constraints require length >= 1).
- `needle == haystack`: `0`.
- No occurrence: `-1` after the whole scan.
