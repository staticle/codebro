Each puzzle is a 7-letter string with distinct letters, and a word is valid for it when the word contains the puzzle's first letter and uses no letter outside the puzzle. With up to `10^5` words and `10^4` puzzles, the naive trap - testing every word against every puzzle - is a billion comparisons, and even an optimized per-pair set check is too slow.

## The key observation

Only the *set* of letters in a word matters, not their order or multiplicity. Encode each set as a 26-bit mask. A word is valid for a puzzle exactly when its mask is a subset of the puzzle's mask and contains the bit of the puzzle's first letter. Since puzzles have only 7 distinct letters, a puzzle's mask has just `2^7 = 128` submasks - few enough to enumerate all of them per puzzle.

## Approach

The reference solution (Python) builds a mask counter and then enumerates submasks:

- For each word, OR together the bits of its letters to get `mask`, and increment `cnt[mask]`. Words that are anagrams or differ only in repeats share one entry.
- For each puzzle, build its `mask` the same way and note `i`, the bit index of `p[0]`.
- Enumerate every submask `j` of `mask` with the standard trick: start at `j = mask`, and repeatedly `j = (j - 1) & mask` until zero. This visits each submask exactly once in decreasing order.
- For each `j`, if bit `i` is set (`j >> i & 1`), add `cnt[j]` to the answer.

```text
cnt = {}
for w in words:
    mask = OR of (1 << (c - 'a')) for c in w
    cnt[mask] += 1

for p in puzzles:
    mask = OR of (1 << (c - 'a')) for c in p
    i = p[0] - 'a'
    x = 0
    j = mask
    while j:
        if j has bit i:
            x += cnt[j]
        j = (j - 1) & mask
    answer.append(x)
```

The Java version is identical with a `HashMap` and `cnt.getOrDefault(j, 0)`.

A mask `j` is a submask of the puzzle mask iff every letter in the word's set appears in the puzzle, so the subset condition is exactly "no letter outside the puzzle". Checking bit `i` adds exactly the requirement that the word contains the first letter. The enumeration covers every submask, hence every possible word mask that could be valid, and `cnt[j]` counts all words with that mask - including words with repeated letters, which collapse to the same mask. Summing over all qualifying submasks therefore counts each valid word exactly once and no invalid word.

## Complexity

- **Time:** `O(total letters in words + P * 2^7)` - mask building is linear, and each puzzle examines at most 128 submasks with `O(1)` hash lookups.
- **Space:** `O(distinct word masks)` for the counter, at most the number of words.

## Edge cases

- A word with more than 7 distinct letters can never match a 7-letter puzzle, and its mask is simply never enumerated.
- Repeated letters (`"aaaa"`) collapse to a single-bit mask, so they are counted once per word.
- Words missing the first letter are filtered by the bit check even though they are submasks.
- A word equal to the puzzle's letter set is counted through `j = mask`.
- `j = 0` is skipped by `while j`, but the empty mask never contains the first letter, so nothing is lost.
