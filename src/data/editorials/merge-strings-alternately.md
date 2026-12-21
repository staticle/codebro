Interleave `word1` and `word2` character by character, starting with `word1`, and append whatever remains of the longer string. Lengths are at most 100, so efficiency is not the issue; the trap is index arithmetic that runs off the end of the shorter string, or a two-phase loop that forgets the tail. The clean framing is that position `i` contributes up to two characters: `word1[i]` if it exists, then `word2[i]` if it exists.

## Approach

1. Record the lengths `m = len(word1)` and `n = len(word2)`.
2. Loop `i` from 0 to `max(m, n) - 1`.
3. If `i < m`, append `word1[i]`.
4. If `i < n`, append `word2[i]`.
5. Join the collected characters and return the string.

```text
m = len(word1), n = len(word2)
ans = []
for i in 0 .. max(m, n) - 1:
    if i < m:
        ans.append(word1[i])
    if i < n:
        ans.append(word2[i])
return join(ans)
```

For every `i` below `max(m, n)`, the loop appends `word1[i]` then `word2[i]` whenever those indices exist, which is exactly alternating order starting from `word1`. Once `i` reaches the shorter string's length only the longer one contributes, so its remaining suffix is appended in order. Every character of both strings is emitted exactly once, in the required order, and no index is ever read out of bounds thanks to the two guards.

## Complexity

- **Time:** $O(m + n)$ - one iteration per output position, constant work each.
- **Space:** $O(m + n)$ for the output buffer (the answer itself); the loop uses $O(1)$ extra.

## Edge cases

- Equal lengths: the strings are perfectly interleaved, `"abc"` and `"pqr"` giving `"apbqcr"`.
- `word1` longer: its tail follows the last `word2` character, `"abcd"` and `"pq"` giving `"apbqcd"`.
- `word2` longer: symmetric, `"ab"` and `"pqrs"` giving `"apbqrs"`.
- Both length 1: two characters, `word1` first.
- Empty inputs are excluded by the constraints (both are at least 1), but the guards would handle them naturally.
