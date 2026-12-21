Insert a space before every character of `s` whose index appears in `spaces`, and return the result. `s` and `spaces` can each be `3 * 10^5` long, and `spaces` is strictly increasing. The naive trap is inserting into the middle of a string or array one index at a time: every insertion shifts the rest of the text, giving `O(n * m)` work (and Python string concatenation rebuilds the whole string each time). Building the answer once, left to right, avoids all shifting.

## Approach

- Keep a pointer `j` into `spaces` and a list `ans` of characters.
- Walk `s` with its index `i`.
- If `j` is in range and `spaces[j] == i`, append a space and advance `j`.
- Append `s[i]`.
- Join `ans` and return it.

```text
ans = []
j = 0
for i, ch in enumerate(s):
    if j < len(spaces) and i == spaces[j]:
        ans.append(' ')
        j += 1
    ans.append(ch)
return ''.join(ans)
```

The invariant is that before processing index `i`, `j` equals the number of entries of `spaces` smaller than `i` - exactly the spaces already emitted. Initially both are zero. Because `spaces` is strictly increasing, at most one entry can equal `i`, so the single `if` handles it and `j` advances by exactly one; entries are never skipped, since no index is passed without comparison. The space is therefore emitted immediately before the character at each requested index, and every character is appended in order. Joining preserves that order, so the output is precisely `s` with the requested spaces inserted. Writing into a preallocated buffer of size `|s| + |spaces|` gives the same result without the intermediate list.

## Complexity

- **Time:** `O(|s| + |spaces|)` - one pass over the string and one step over the space indices, plus the join.
- **Space:** `O(|s| + |spaces|)` for the output (an equivalent `O(1)` auxiliary variant fills a preallocated buffer directly).

## Edge cases

- `spaces[0] = 0`: the result starts with a space (the third example inserts one before every character).
- A space at the last index: inserted before the final character, never after it.
- `spaces` covering every index: the output alternates space and character.
- Very long inputs: the single pass is essential; repeated insertion would be quadratic.
- Duplicate indices cannot occur, since `spaces` is strictly increasing.
- After the last space index is consumed, `j == len(spaces)` and the range check keeps the remaining scan safe.
