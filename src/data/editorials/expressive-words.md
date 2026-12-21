A query word is stretchy if `s` can be produced from it by extending letter groups, where an extension may only grow a group to size 3 or more. With at most 100 words of 100 letters, brute force over extension sequences is out; the question is a per-word structural check.

## The key observation

Extensions never reorder letters and never split or merge groups, so `s` and the word must have the same sequence of letters as runs - `h`, `e`, `l`, `o` in both `"hello"` and `"heeellooo"`. For each aligned group with counts `c1` in `s` and `c2` in the word: `c2 <= c1`, and either `c1 == c2` (the group was untouched) or `c1 >= 3` (the group was extended to its final size).

## Approach

- `check(s, t)`: if `t` is longer than `s`, return `false`.
- Walk both strings with pointers `i`, `j`. While both have characters: the characters must match; count the run of that character in each string (`c1`, `c2`) and advance past both runs.
- Reject when `c1 < c2` (a group cannot shrink) or `c1 < 3` and `c1 != c2` (a 1- or 2-letter group cannot be produced by extension).
- At the end require both pointers to be exhausted.
- Count the words that pass.

```text
check(s, t):
    if len(t) > len(s): return false
    i = j = 0
    while i < len(s) and j < len(t):
        if s[i] != t[j]: return false
        c1 = run length of s at i; i += c1
        c2 = run length of t at j; j += c2
        if c1 < c2 or (c1 < 3 and c1 != c2): return false
    return i == len(s) and j == len(t)

answer = number of t in words with check(s, t)
```

Necessity: the run sequences must match because extension preserves order and group identity; `c2 <= c1` because extension only adds characters; if a group changed then its final size is at least 3, because that is the only allowed result of an extension. Sufficiency: if all groups satisfy the conditions, extend every group with `c2 < c1` up to exactly `c1` - each such `c1` is at least 3, so every operation is legal - and leave equal groups alone, producing exactly `s`. The final pointer test ensures neither string has a leftover group, so a word with one extra run is rejected.

## Complexity

- **Time:** `O(|s| * words.length + sum |words[i]|)` - each word is checked with a single linear scan, and `s` is rescanned per word. Both are at most 100, so this is trivial.
- **Space:** `O(1)` beyond the input.

## Edge cases

- Word longer than `s`: impossible, rejected up front.
- Different letter order: rejected on the first mismatch.
- A group of 1 or 2 in `s`: it must match exactly (`"helo"` fails against `"heeellooo"` because the `ll` group cannot become `l`).
- The word equals `s`: every group matches exactly, counted.
- Words sharing a prefix of groups but missing a trailing group: rejected by `i == len(s)`.
