Expand each word of `s` by repeating its `i`-th character `i + 1` times, then answer index `k` in the result. The expanded string can be near `5 * 10^9` characters long for `|s| = 10^5`, so building it is impossible; the reference walks the words left to right, tracking how far `k` still lies from the end, and never materializes `t`.

## Approach

For a word of length `L`, its expansion has `m = L(L + 1) / 2` characters, followed by exactly one space in `t` (except after the last word). The reference keeps `k` as a position relative to the current word: if `k == m`, index `k` is that trailing space; if `k > m`, subtract `m + 1` (the word plus its space) and move to the next word; otherwise locate the character inside the word by walking its characters and their prefix sums `1, 1 + 2, 1 + 2 + 3, ...` until the cumulative count exceeds `k`.

```text
for each word w in s, split on single spaces:
    m = (1 + len(w)) * len(w) // 2
    if k == m: return " "
    if k > m:
        k -= m + 1
        continue
    cur = 0
    for i in 0..len(w)-1:
        cur += i + 1
        if k < cur: return w[i]
```

The invariant: before processing a word, `k` is the offset of the answer within that word's own block of `m + 1` characters (the expansion plus the following space), or within the last word's block of `m` characters. Each iteration either returns the answer or transfers the question to the next word unchanged, so the search is exhaustive and single-pass; the space branch is correct because a space occupies exactly index `m` after a non-final word, and validity of `k` guarantees `k == m` can only fire where a space exists.

## Complexity

- **Time:** `O(|s|)` - every character is scanned at most once across all words.
- **Space:** `O(1)` beyond the input.

## Edge cases

- `k = 0`: always the first character of the first word.
- A `k` landing exactly on a word boundary returns `" "`; `k` between words is never confused with a letter.
- Words of length `1` contribute exactly one character plus a space.
- `m` reaches about `5 * 10^9` for a single long word - use 64-bit integers for the triangular number, as the Java reference does with `long`.
- The final word has no trailing space, and the fallback return after the loop is unreachable for valid `k`.