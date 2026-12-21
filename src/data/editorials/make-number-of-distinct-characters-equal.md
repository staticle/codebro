One swap exchanges a character of `word1` with a character of `word2`; decide whether the two distinct-character counts can be made equal. With lengths up to $10^5$, trying all index pairs is $10^{10}$ - hopeless. But only the 26 lowercase letters matter, so the reference tries all $26 \times 26$ character pairs and asks what one swap would do to the two counts, in $O(1)$ per pair.

## Approach

Count both strings into `cnt1`, `cnt2`, with distinct counts `x`, `y`. For every pair `(c1, c2)` of characters actually present (`c1` in `word1`, `c2` in `word2`):

- If `c1 == c2`, the swap changes nothing, so it works exactly when `x == y`.
- Otherwise, after swapping one `c1` out of `word1` for one `c2`:
  - `word1` loses `c1` only if it had a single copy (`v1 == 1`), and gains `c2` only if it had none (`cnt1[c2] == 0`):
    `a = x - (v1 == 1) + (cnt1[c2] == 0)`.
  - `word2` symmetrically: `b = y - (v2 == 1) + (cnt2[c1] == 0)`.
  - The swap succeeds if `a == b`.

```text
cnt1, cnt2 = counts of word1, word2
x, y = len(cnt1), len(cnt2)
for c1, v1 in cnt1:
    for c2, v2 in cnt2:
        if c1 == c2:
            if x == y: return True
        else:
            a = x - (v1 == 1) + (cnt1[c2] == 0)
            b = y - (v2 == 1) + (cnt2[c1] == 0)
            if a == b: return True
return False
```

The formulas are exact because a swap moves exactly one occurrence: a character disappears from a string iff its count was one, and appears iff its count was zero. All other characters keep their presence, so the distinct count changes by exactly those two terms. Enumerating every pair of present characters therefore covers every possible distinct outcome of a single swap, and returning `false` after the loop means no swap equalizes the counts. Booleans are used as integers in the arithmetic, which is the compact trick in the reference.

## Complexity

- **Time:** $O(n + m + 26^2)$ - counting is linear; the pair loop is constant size.
- **Space:** $O(26)$ - two frequency tables.

## Edge cases

- `x == y` with a shared character: swapping that character is a no-op but still a legal move, returns `true`.
- Swapping a character that exists only once removes it from its string: the `v == 1` term.
- Swapping into a string that already has the character adds nothing: the `cnt == 0` term.
- Strings with no character in common: only the `c1 != c2` branches are considered.
- Single-character strings: swapping may empty one string's distinct set - the formulas handle it.
