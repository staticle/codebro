Given a string `s` and a list of words, decide whether `s` is the concatenation of the first $k$ words for some positive $k$. The sizes are tiny (at most 100 words, `s` up to 1000 characters), so even a quadratic attempt over every $k$ would pass. The naive trap is `s.startswith(words.join(""))` or comparing against a prefix of one word - `s` must end exactly at a word boundary and use whole words.

## The key observation

The concatenation lengths strictly increase as more words are added. So there is at most one index where the running length equals $|s|$; if the running total jumps past it, no later prefix can match either.

## Approach

Accumulate word lengths. When the total first equals `len(s)`, the only candidate is exactly those words joined - compare and return. If the loop ends without equality, return `false`.

```text
total = 0
for i, w in enumerate(words):
    total += len(w)
    if total == len(s):
        return "".join(words[:i + 1]) == s
return false
```

If `s` really is a prefix string, the comparison at its boundary succeeds. If a comparison succeeds, `s` is literally the concatenation of the first $i+1 \ge 1$ words, so it is a prefix string. The strict growth of `total` means no other index can equal $|s|$, so falling through the loop (including the case where the total overshoots) correctly means `false`.

## Complexity

- **Time:** $O(|s| + \sum |words[i]|)$ in the worst case - the join and comparison happen once, against a candidate of total length $|s|$.
- **Space:** $O(|s|)$ for the joined candidate.

## Edge cases

- `s` shorter than the first word: `false`.
- `s` equal to the first word: `true` with $k = 1$.
- `s` longer than all words combined: `false`.
- `s = "ab"`, `words = ["abc"]`: the total overshoots, `false`.
- `s = "abc"`, `words = ["ab", "c"]`: `true` at the second word.
- `s = "iloveleetcode"`, `words = ["i", "love", "leetcode", "apples"]`: `true` after three words.
