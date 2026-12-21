Two equal-length strings are given, and one character of `t` may be replaced per step. The goal is the minimum number of replacements that makes `t` an anagram of `s`, i.e. gives both strings the same multiset of letters. The naive trap is counting positions where `s[i] != t[i]` - anagram-ness ignores order, so `t = "ba"` against `s = "ab"` needs zero steps even though both positions differ.

## Approach

Count the letters of `s`. Walk `t` and decrement the count for each letter. If a count goes negative, `t` has supplied more copies of that letter than `s` contains, and each such excess copy must be replaced; increment the answer. The total excess equals the total deficit, so replacing each excess unit with a needed letter fixes the multiset in exactly that many steps.

```text
count = frequency of each letter in s
steps = 0
for c in t:
    count[c] -= 1
    if count[c] < 0:
        steps += 1
return steps
```

After processing a prefix of `t`, `count[c]` equals (copies in `s`) minus (copies of `c` processed so far), and `steps` is the number of excess copies seen. A copy that drives a count negative cannot stay: `t` already has more of `c` than the target multiset allows. Conversely, one replacement removes one excess copy and can create any missing letter, so `steps` replacements suffice. Hence the final count is both a lower bound and achievable - the minimum.

## Complexity

- **Time:** $O(n)$ - one pass over each string with $O(1)$ work per character.
- **Space:** $O(1)$ - at most 26 counters.

## Edge cases

- Already anagrams: every count stays non-negative, answer 0.
- No shared letters: every character of `t` is excess, answer `n`.
- One letter repeated: `s = "aaa"`, `t = "bbb"` gives 3.
- Different order, same multiset: answer 0.
- Excess appears early: the counter goes negative and every further copy keeps counting.
