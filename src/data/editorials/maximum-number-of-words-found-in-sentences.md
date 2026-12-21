Given sentences that are lists of words separated by single spaces, with no leading or trailing space, return the maximum number of words in one sentence. The constraints are tiny (up to 100 sentences of 100 characters), so the only real trap is overcomplicating it - building a full token array per sentence or splitting into sublists just to count. Since the input is well formed, counting separators is enough.

## The key observation

In a well-formed sentence, every word after the first is preceded by exactly one space, and there are no other spaces. So a sentence with `m` words has exactly `m - 1` spaces: `words = spaces + 1`. The answer is therefore `1 + max(spaces per sentence)`.

## Approach

- Keep `best = 0`.
- For each sentence, count its spaces (or count words directly by starting at 1 and incrementing on each space, as the Java reference does).
- Return `1 + best`.

```text
best = 0
for s in sentences:
    c = count of ' ' in s
    best = max(best, c)
return best + 1
```

Every sentence is guaranteed non-empty and contains at least one word, so `1 + best` is always at least 1. The single-space guarantee makes the space count exact: a run of several spaces would overcount, but the problem statement rules that out, and no leading or trailing space means the last word is never missed. Maximizing the space count and adding one maximizes the word count, since the map `m -> m - 1` is monotone. The direct counting loop - `cnt = 1`, `cnt += 1` per space - computes the same quantity without relying on the arithmetic shortcut.

## Complexity

- **Time:** `O(L)` where `L` is the total length of all sentences - each character is examined once.
- **Space:** `O(1)` - a single counter.

## Edge cases

- A one-word sentence has no spaces and contributes `1`.
- Several sentences tying for the maximum: the result is that shared count.
- Sentences of very different lengths: the maximum, not the last or the average, is returned.
- Many words in one sentence: only the space count matters.
- The array is non-empty, so there is always a maximum.
