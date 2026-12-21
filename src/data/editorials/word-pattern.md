Given a `pattern` of lowercase letters and a string `s` of space-separated words, decide whether `s` follows the pattern: a full match where each pattern letter maps to exactly one word and each word maps to exactly one letter. The bijection is the constraint that matters - both directions must be enforced. The naive trap is keeping only a letter-to-word map. That accepts `pattern = "ab"` with `s = "dog dog"`, because both letters can independently map to the same word, even though the words do not form a bijection. A second trap is comparing `pattern.length` with `s.length` instead of with the number of words.

## Approach

Split `s` on spaces. If the number of words differs from the pattern length, return false immediately - a bijection needs equal finite sets. Then keep two maps: `d1` from pattern letter to word, and `d2` from word to pattern letter. Walk both sequences in lockstep; for each pair `(a, b)`:

- If `a` is already mapped and its word is not `b`, return false.
- If `b` is already mapped and its letter is not `a`, return false.
- Otherwise record `d1[a] = b` and `d2[b] = a`.

If the walk finishes, return true.

```text
ws = s.split()
if len(pattern) != len(ws): return false
d1 = {}, d2 = {}
for (a, b) in zip(pattern, ws):
    if (a in d1 and d1[a] != b) or (b in d2 and d2[b] != a):
        return false
    d1[a] = b
    d2[b] = a
return true
```

After processing a prefix, `d1` and `d2` are exact inverses of each other on that prefix: every letter seen has one word, every word seen has one letter, and no two letters share a word or vice versa. The two checks are exactly what preserves this - the first rejects a letter changing its word, the second rejects a word changing its letter. By induction the maps stay consistent, and if the whole string is consumed the relation is a bijection on all pairs, which is the definition of a full match. Length equality is necessary because a bijection between two sets requires the same cardinality.

## Complexity

- **Time:** `O(|s| + m)` where `m` is the pattern length - splitting scans `s`, and the loop does one dictionary lookup per pair.
- **Space:** `O(m)` for the word list and the two maps.

## Edge cases

- Different word count and pattern length: rejected before any mapping, e.g. `pattern = "ab"`, `s = "dog"`.
- `pattern = "abba"`, `s = "dog cat cat dog"`: true, the canonical bijection.
- `pattern = "abba"`, `s = "dog cat cat fish"`: false, `b` must map to both `cat` and `fish`.
- `pattern = "aaaa"`, `s = "dog cat cat dog"`: false, `a` cannot take two different words.
- `pattern = "ab"`, `s = "dog dog"`: false, two letters would share one word - this is the case a single map misses.
- Single letter and single word: true.
- Words are separated by exactly one space per the constraints, so a plain `split()` is enough.
