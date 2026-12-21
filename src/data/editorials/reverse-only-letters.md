Reverse the English letters in `s` while every non-letter keeps its position. The naive traps are reversing the whole string (punctuation moves) or filtering out the letters, reversing them and reinserting (correct but does two extra passes and allocates); a subtler bug is using `isalnum`, which treats digits as reversible. The constraint is tiny (`n <= 100`), but the two-pointer version is both simpler and optimal.

## Approach

Work on a mutable copy of the string - a character list. Put `i` at the start and `j` at the end. Advance `i` while it points at a non-letter, retreat `j` symmetrically, then swap the two letters and move both pointers inward. Repeat until `i >= j`, and join the list.

```text
cs = characters of s
i, j = 0, len(cs) - 1
while i < j:
    while i < j and cs[i] is not a letter: i += 1
    while i < j and cs[j] is not a letter: j -= 1
    if i < j:
        swap(cs[i], cs[j])
        i += 1; j -= 1
return join(cs)
```

The invariant is that every position outside `[i, j]` is final: non-letters were never moved, and each swap placed the rightmost remaining letter at the left edge and the leftmost remaining letter at the right edge. When `i >= j`, at most one letter remains in the middle and it belongs there, so the string is exactly the required reversal of letters. Skipping non-letters on both sides is safe because they must stay put anyway.

## Complexity

- **Time:** `O(n)` - each pointer moves monotonically and each character is examined once.
- **Space:** `O(n)` for the mutable copy (which is the output itself); `O(1)` extra.

## Edge cases

- No letters at all (`"1-2=3"`): both pointers meet without a swap and the string is unchanged.
- All letters: the whole string is reversed.
- A single letter surrounded by punctuation: it stays put.
- Mixed case: case travels with the letter (`"a-bC"` becomes `"C-ba"`).
- Digits and symbols are treated like any other non-letter.
