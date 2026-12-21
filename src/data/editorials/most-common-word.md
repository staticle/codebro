Given a paragraph and a list of banned words, return the most frequent word that is not banned, in lowercase. Words are case-insensitive, and the paragraph can only contain letters, spaces and the punctuation `"!?',;."` - so a word is a maximal run of letters, and punctuation merely separates words. The answer is guaranteed to exist and be unique. The naive traps are splitting on spaces only, which leaves `"ball,"` distinct from `"ball"`, forgetting to lowercase so `"Bob"` and `"bob"` count separately, or counting banned words and filtering at the end. The paragraph is at most 1000 characters, so a single scan is enough.

## Approach

The reference solution normalizes while scanning and keeps a frequency map plus the current best.

1. Put the banned words in a hash set.
2. Walk the paragraph one character at a time, building the current word from letters, each lowercased.
3. When a non-letter (or the end of the string) is hit, the word is complete: if it is non-empty and not banned, increment its count and update the best word when the count exceeds the best so far.
4. Reset the word and continue. Return the best word.

```text
banned_set = set(banned)
counts = empty map
best = ""
best_count = 0
word = ""
for ch in paragraph + " ":
    if ch is a letter:
        word += lowercase(ch)
    else if word is not empty:
        if word not in banned_set:
            counts[word] += 1
            if counts[word] > best_count:
                best, best_count = word, counts[word]
        word = ""
return best
```

The appended sentinel space flushes a word that ends the paragraph.

## Correctness

The problem defines words as letter sequences without punctuation, so maximal letter runs are exactly the words. Lowercasing each letter makes the comparison case-insensitive, as required. Every occurrence increments exactly one word's count, and banned words are excluded before counting, so `counts` holds only eligible words with their true frequencies. The returned word is one with the maximal count among them; since the answer is guaranteed unique, tracking the first strict improvement identifies it exactly. Ties among non-banned words cannot occur by the guarantee, but the strict `>` would still return a valid maximum if they did.

## Complexity

- **Time:** `O(P + B)` where `P` is the paragraph length and `B` the total length of banned words - one pass over the paragraph and set/map operations in `O(1)` average.
- **Space:** `O(B + W)` for the banned set and the map over the `W` distinct eligible words, both bounded by the input size.

## Edge cases

- `banned` is empty: every word is eligible.
- Punctuation adjacent to a word (`"ball,"`, `"hit."`): the run ends correctly at the punctuation.
- Paragraph ending in a letter: the sentinel flushes the last word.
- Multiple case variants (`"Bob"`, `"BOB"`): merged into one lowercase key.
- The overall most frequent word is banned: it is skipped and the next eligible word wins.
- Single-letter word followed by punctuation (`"a."`): returns `"a"`.
- Words separated by several punctuation marks or spaces: empty runs are ignored.
- Banned words absent from the paragraph: harmless.
