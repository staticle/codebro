Given a list of words, return every character that occurs in all of them, with multiplicity: if `e` appears twice in every word, it is returned twice. The order is irrelevant. The naive trap is intersecting the words as sets, which answers "which characters appear everywhere" but drops duplicates - `["bella","label","roller"]` should yield two `l`s, not one. Checking each occurrence of each character independently is correct but clumsier.

## Approach

1. Count the characters of the first word into `cnt`.
2. For every word, count its characters into `t`.
3. For every character `c` in `cnt`, set `cnt[c] = min(cnt[c], t[c])`; a character missing from `t` contributes 0.
4. Expand `cnt`: append `c` exactly `cnt[c]` times.

```text
commonChars(words):
    cnt = character counts of words[0]
    for w in words:
        t = character counts of w
        for c in keys(cnt):
            cnt[c] = min(cnt[c], t[c] or 0)
    ans = []
    for c in keys(cnt):
        repeat cnt[c] times: ans.append(c)
    return ans
```

After processing any prefix of words, `cnt[c]` is the minimum of the counts of `c` across those words - true initially for the first word, and step 3 preserves exactly that minimum. At the end, `cnt[c]` is the largest `m` such that `c` occurs at least `m` times in every word, which is precisely the multiplicity of `c` in the multiset intersection. Expanding repeats each character the right number of times; order does not matter because the problem accepts any order. Since the alphabet is 26 letters, iterating over the keys of `cnt` while updating their values is safe - no key is added or removed.

## Complexity

- **Time:** `O(total characters + 26 * number of words)` - counting plus one constant-size scan per word.
- **Space:** `O(26 + output)` - two small count tables plus the answer.

## Edge cases

- One word: the answer is that word's characters as a multiset.
- No character common to all words: empty output.
- A common character with different multiplicities: the minimum wins.
- Words of very different lengths.
- All words identical: the answer repeats that word's multiset.
