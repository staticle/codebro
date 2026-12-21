Given an array of words and two different words that both occur in it, return the smallest index distance between an occurrence of one and an occurrence of the other. The array can hold up to `3 * 10^4` words. The naive trap is to collect every position of both words and test all pairs - quadratic when both words are common - or to rescan outward from each occurrence. A single left-to-right pass with the last seen positions is enough.

## Approach

Keep `i` and `j`, the most recent positions of `word1` and `word2`, both initially `-1`. Scan the array once. On each word, update the corresponding position; once both are known, the current pair is the closest pair seen so far across the boundary between the two words, so update the answer with `abs(i - j)`.

```text
i = -1
j = -1
ans = infinity
for k, w in enumerate(wordsDict):
    if w == word1:
        i = k
    if w == word2:
        j = k
    if i != -1 and j != -1:
        ans = min(ans, abs(i - j))
return ans
```

Because `word1 != word2`, one position can never update both indices.

Consider the occurrences of the two words merged into one sorted sequence. The scan examines exactly the consecutive pairs of that sequence: whenever a new occurrence arrives, it is compared with the most recent occurrence of the other word. Any non-consecutive pair has at least one occurrence of one of the two words strictly between its endpoints, and that middle occurrence is closer to one endpoint, so it cannot be optimal. Therefore the minimum over consecutive pairs - which is what the scan computes - equals the global minimum. The answer is initialized to infinity, but both words are guaranteed present, so the scan always sets it.

## Complexity

- **Time:** `O(n)` - one pass over the array, constant work per word.
- **Space:** `O(1)` - two positions and the running minimum.

## Edge cases

- The two words adjacent: the answer is `1`.
- A word occurring once: its single position is compared against every occurrence of the other word as the scan passes them, so the closest one wins.
- Many repeats of both words: only consecutive occurrences in the merged order matter.
- The optimal pair at the very start or very end: every occurrence is processed, so both are seen.
- Word lengths and contents are irrelevant; only equality matters.
