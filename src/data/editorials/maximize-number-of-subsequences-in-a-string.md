Given a string `text` and a two-character `pattern`, insert exactly one copy of either `pattern[0]` or `pattern[1]` at any position, and maximize how many times `pattern` appears as a subsequence afterwards. `text` can have 10^5 characters. The naive trap is to try every insertion position and recount subsequences each time - `O(n^2)` or worse - or to assume the best position is arbitrary rather than an extreme. Recounting itself has a trap too: a nested loop over first and second characters is `O(n^2)`; the count must be accumulated in one pass.

## The key observation

The number of subsequence occurrences in the original text equals, for each occurrence of `pattern[1]`, the number of `pattern[0]` characters before it. Inserting `pattern[0]` at the very front creates one new occurrence with every existing `pattern[1]`, the most possible for that character; inserting `pattern[1]` at the very end creates one with every existing `pattern[0]`. So the answer is the original count plus `max(count0, count1)`.

## Approach

- Scan once, keeping `x` = occurrences of `pattern[0]` seen so far and `y` = occurrences of `pattern[1]` seen so far.
- When the current character is `pattern[1]`, it closes `x` subsequences: add `x` to the answer, then increment `y`.
- When it is `pattern[0]`, increment `x`.
- After the scan, add `max(x, y)` for the inserted character.

```text
ans = 0; x = 0; y = 0
for c in text:
    if c == pattern[1]:
        y += 1
        ans += x
    if c == pattern[0]:
        x += 1
ans += max(x, y)
return ans
```

The two `if`s (not `else if`) matter when `pattern[0] == pattern[1]`: the same character can close earlier occurrences as the second character and then open new ones as the first, which is exactly how subsequences of a repeated character should be counted.

The accumulation is correct because every subsequence occurrence has a unique second character, counted when that position is reached, paired with each earlier first character. For the insertion, placing `pattern[0]` at position `p` gains only the `pattern[1]` characters after `p`, at most `y`; placing `pattern[1]` gains only the `pattern[0]` characters before `p`, at most `x`. Both bounds are attained at the extremes, so `max(x, y)` is optimal.

## Complexity

- **Time:** `O(n)` - a single pass over `text`.
- **Space:** `O(1)` - three counters.

## Edge cases

- `pattern[0] == pattern[1]`: both insertions are identical and the two counters stay equal; the formula still holds.
- Neither character occurs in `text`: a single inserted character cannot complete the length-2 pattern, so the answer is 0.
- Only `pattern[0]` occurs: inserting `pattern[1]` at the end yields `count0`.
- Only `pattern[1]` occurs: inserting `pattern[0]` at the front yields `count1`.
- `text` of length 1.
- The answer can exceed 32 bits (about `n^2 / 4` for 10^5 characters), so use 64-bit arithmetic.
