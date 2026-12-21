Build a new string containing exactly those characters of `s` (lowercase letters, length up to `100`) that appear fewer than `k` times in the whole string, preserving their original order; every occurrence of a qualifying character is kept. The size is tiny, so performance is irrelevant - the trap is procedural: a single left-to-right pass cannot decide anything, because whether a character qualifies depends on its total count, which is only known after the string has been read to the end.

## Approach

The reference is the standard two-pass count-then-filter:

- First pass: count occurrences of every character (a `Counter`, or a 26-slot array in the typed references).
- Second pass: walk `s` again in order and append each character whose stored count is below `k`.
- Join the kept characters into the result.

```text
cnt = count of each character in s
ans = []
for c in s:
    if cnt[c] < k:
        ans.append(c)
return join(ans)
```

The invariant: after the first pass, `cnt[c]` is the exact total frequency of `c`, so the second pass's test `cnt[c] < k` is decidable at every position and consistent across all occurrences of the same character - either all of them are kept or none are, which is what "every occurrence of a character that occurs fewer than `k` times is kept" requires. Iterating `s` in the second pass (rather than iterating distinct characters and splicing) is what preserves order for free.

Note what the filter is not: it does not remove characters one occurrence at a time, and it does not re-evaluate counts as characters are dropped. A character's qualification is judged against the counts in the original string, before any filtering happens.

## Complexity

- **Time:** `O(n)` - two passes over the string; `O(26)` or `O(n)` extra space for the counts.
- **Space:** `O(n)` for the output in the worst case.

## Edge cases

- `k = 1`: no character occurs fewer than once, so the result is always the empty string.
- `k` exceeds every character's count, e.g. `k = s.length` with all-distinct characters: every character qualifies and the result equals `s`.
- All characters identical and `k = 2`: the single character occurs `n >= 2` times, so the result is empty.
- Mixed string like `"aadbbcccca"` with `k = 3`: `a` (3 times) and `c` (4 times) are dropped entirely; `d` and `b` survive with all their occurrences, giving `"dbb"`.
- Qualifying characters interleaved with dropped ones: order of survivors follows `s`, not grouping by character.
- Empty result is a valid answer, not an error.