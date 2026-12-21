Split every word on the separator character, concatenate the pieces in order, and drop empty strings. The inputs are tiny (at most 100 words of at most 20 characters), so any linear scan works; the interesting parts are the details. The separator is one of `. , | $ # @`. The naive traps are: keeping empty pieces (`"$easy$".split("$")` has an empty string at each end), splitting the joined text instead of each word (pieces would run across word boundaries), or building a regular expression from the separator without escaping it - `.` matches anything, `|` is alternation, `$` is end-of-string, so splitting on the regex `.` returns `[]` instead of the pieces.

## Approach

For each word, scan its characters and cut at every separator, collecting only non-empty pieces; the order of words and of pieces is the input order. In most languages the built-in literal split already does the scan, so the reference is a one-liner: split each word on the separator character and filter out empties.

```text
splitWordsBySeparator(words, separator):
    ans = []
    for w in words:
        start = 0
        for i in 0 .. length(w):
            if i == length(w) or w[i] == separator:
                if i > start:
                    append w[start .. i-1] to ans
                start = i + 1
    return ans
```

The invariant is: at the end of processing a word, `ans` contains exactly the non-empty maximal substrings without a separator of that word, in left-to-right order, appended to the results of the previous words. Each cut emits `w[start..i-1]` precisely when it is non-empty, and `start` moves past the separator, so no emitted piece contains a separator and no non-empty separator-free piece is skipped. Concatenating the emitted pieces with separators reconstructs each word, so dropping the empty pieces only removes separators and empty segments - never letters. Therefore the output is exactly the requested list, and processing words in order preserves the required global order.

## Complexity

- **Time:** `O(L)` where `L` is the total number of characters across all words - each character is inspected once.
- **Space:** `O(L)` for the output (at most `L` characters plus one entry per piece).

## Edge cases

- Leading or trailing separators: `"$easy$"` yields `["easy"]`; the empty ends are dropped.
- Consecutive separators: `"a..b"` yields `["a", "b"]`.
- A word consisting only of separators: `"|||"` yields nothing, and if it is the only word the answer is `[]`.
- No separator in a word: the word itself is emitted unchanged.
- A one-character word equal to the separator: dropped.
- Separator is a regex metacharacter (`.` `|` `$`): split on the literal character, or escape it before building a regex.
- Empty words do not occur per the constraints, but they would contribute nothing anyway.
