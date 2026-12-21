Now a letter is special only if it has both cases and every lowercase occurrence comes before the first uppercase occurrence. With `word` up to `2 * 10^5`, the naive trap is a nested check of each lowercase occurrence against each uppercase one, which is quadratic. The whole condition collapses to a single comparison.

## The key observation

"Every lowercase occurrence is before the first uppercase occurrence" holds iff the last lowercase occurrence is before the first uppercase occurrence. One last position and one first position per character are enough - no per-occurrence checks.

## Approach

- Keep `first[c]` and `last[c]`, storing 1-based positions and 0 for "absent".
- Scan `word` once, updating both.
- For each `i` in `0..25`, count it if `last['a' + i] != 0` and `last['a' + i] < first['A' + i]`.

```text
first[code] = 0, last[code] = 0 for all codes
for i in 1 .. len(word):
    c = word[i - 1]
    if first[c] == 0: first[c] = i
    last[c] = i
ans = 0
for i in 0 .. 25:
    lo = 'a' + i, up = 'A' + i
    if last[lo] != 0 and last[lo] < first[up]:
        ans += 1
return ans
```

If `last[lower] < first[upper]`, every lowercase position is at most `last` and every uppercase position is at least `first`, so all lowercase occurrences precede all uppercase ones. Conversely, if some lowercase occurrence is after the first uppercase one, then `last[lower]` is too, so the test fails. The `!= 0` guard is essential: with no lowercase occurrences `last` is 0, which would otherwise satisfy `0 < first[upper]`; with no uppercase occurrences `first` is 0 and the comparison already fails.

## Complexity

- **Time:** `O(n + 26)`.
- **Space:** `O(1)`.

## Edge cases

- `"AbBCab"`: `a` occurs after `A`, so the answer is 0.
- `"aaAbcBC"`: 3.
- Only one case present: 0.
- 1-based positions with 0 as the sentinel avoid ambiguity at index 0.
- One late lowercase occurrence disqualifies just that letter, not the others.
