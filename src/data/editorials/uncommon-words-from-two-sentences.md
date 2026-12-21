A word is uncommon when it occurs exactly once in one sentence and not at all in the other. The sentences are at most 200 characters, so the size is not the issue - the obvious set tricks are wrong. The symmetric difference of the two word sets keeps a word that appears once in each sentence, and checking each sentence independently keeps a word that repeats in one sentence while missing from the other. The condition is about the combined frequency, so per-sentence bookkeeping is the trap.

## The key observation

A word is uncommon exactly when its total number of occurrences across both sentences is one. If the total is one, the single occurrence lies in one sentence and the other contains none. If the word is uncommon, it has exactly one occurrence overall. So there is no need to track which sentence a word came from - one merged frequency table is enough.

## Approach

- Split each sentence into words.
- Count every word from both sentences in a single map; the Python reference adds the two `Counter`s, which sums counts per key.
- Collect every key whose count equals `1`.
- Return the collection; any order is allowed.

```text
counts = empty map
for word in split(s1) + split(s2):
    counts[word] += 1
ans = []
for word, c in counts:
    if c == 1:
        ans.append(word)
return ans
```

For every word `w`, `counts[w]` equals its occurrences in `s1` plus its occurrences in `s2`. If `counts[w] == 1`, all occurrences are the single one in one sentence, so `w` is uncommon. If `w` is uncommon, it has one occurrence in one sentence and zero in the other, so `counts[w] == 1`. The filter therefore returns exactly the uncommon words, and `Counter` addition is just counting the concatenation of the two word lists.

## Complexity

- **Time:** `O(|s1| + |s2|)` - splitting scans both strings once, and counting and scanning touch each word once.
- **Space:** `O(w)` for the map and the answer, where `w` is the number of distinct words; at most the input size.

## Edge cases

- A word appearing once in each sentence has count `2` and is correctly excluded.
- A word repeated inside one sentence is excluded even when the other sentence lacks it.
- Identical sentences produce an empty answer.
- Single-word sentences: each word is returned only if it appears once overall.
- Input has single spaces and no leading or trailing spaces, so a plain split yields no empty tokens.
- Order is arbitrary; any permutation of the answer is accepted.
