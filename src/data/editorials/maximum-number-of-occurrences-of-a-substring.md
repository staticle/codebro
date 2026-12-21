Given a string `s`, find the maximum number of occurrences of any substring whose length lies in `[minSize, maxSize]` and which contains at most `maxLetters` distinct characters. Occurrences may overlap. The naive trap is to enumerate every length in the range and count every window, which is a lot of hashing for `n` up to `10^5`; the other trap is to assume distinct-letter checks are expensive, when in fact `minSize <= 26` bounds the work per window.

## The key observation

Only windows of length `minSize` matter. Any valid substring of length `L > minSize` has a prefix of length `minSize`; that prefix contains no more distinct characters, so it is also valid. Every occurrence of the longer substring contributes an occurrence of its prefix at the same starting index, so the prefix occurs at least as many times. Therefore the best answer is always attained at length `minSize`, and `maxSize` never affects the result.

## Approach

- Slide a window of length `minSize` across `s`.
- For each window, collect its distinct characters (a set, or a frequency window).
- If there are at most `maxLetters` of them, increment that substring's counter and update the best.
- Return the best, which is `0` if no window qualifies.

```text
best = 0; cnt = empty map
for i in 0 .. n - minSize:
    t = s[i : i + minSize]
    if distinct(t) <= maxLetters:
        cnt[t] += 1
        best = max(best, cnt[t])
return best
```

Correctness follows from the observation: for every valid substring of any allowed length, its `minSize` prefix is valid and at least as frequent, so a maximum over `minSize` windows is a global maximum. Counting exact window strings means overlapping occurrences are counted separately, which matches the problem. The distinct-letter check is exact because a set (or a window frequency map) contains precisely the characters appearing in the window.

## Complexity

- **Time:** `O(n * minSize)` with the reference's per-window set construction, and `O(n)` with a maintained frequency window; `minSize <= 26`, so both are fine for `n = 10^5`.
- **Space:** `O(n)` for the counter of substrings, which holds at most one entry per starting position.

## Edge cases

- `minSize == maxSize`: every candidate has the same length, and the observation is trivially the whole story.
- `minSize = 1`: each single character is a window, and the answer is the highest multiplicity among characters, subject to `maxLetters >= 1` (always true).
- No window has few enough distinct letters: return `0`.
- A window may occur many times, as `"aaa"` does in `"aaaa"`.
- `maxSize` is deliberately ignored; any answer relying on it would be dominated by a shorter prefix.
