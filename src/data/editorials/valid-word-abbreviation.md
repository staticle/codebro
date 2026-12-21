An abbreviation replaces some non-adjacent, non-empty substrings of `word` with their lengths, and the lengths may not have leading zeros. We must decide whether `abbr` is a valid abbreviation of `word`. The constraints are tiny (`word` up to 20 characters, `abbr` up to 10), so the real difficulty is in the details rather than speed: a number in `abbr` stands for a block of that many characters, `"0"` would mean an empty block, and `"01"` has a leading zero. The naive trap is to expand the abbreviation into a candidate string, or to parse all numbers first and compare lengths - both miss that letters and numbers interleave and that a trailing number must land exactly at the end of `word`.

## Approach

Walk both strings with pointers `i` over `word` and `j` over `abbr`, accumulating the current number in `x`.

- If `abbr[j]` is a digit, reject it when it is `'0'` and `x == 0` (this catches both `"0"` and leading zeros), then `x = x * 10 + digit`.
- Otherwise it is a letter: skip `x` characters of `word`, reset `x`, and require `word[i]` to equal `abbr[j]` before advancing `i`.
- Advance `j` each step.

After the loop, `abbr` must be fully consumed and the pending skip must land exactly on the end: `i + x == len(word) and j == len(abbr)`.

```text
i = 0; j = 0; x = 0
while i < len(word) and j < len(abbr):
    if abbr[j] is a digit:
        if abbr[j] == '0' and x == 0: return false
        x = x * 10 + digit(abbr[j])
    else:
        i = i + x; x = 0
        if i >= len(word) or word[i] != abbr[j]: return false
        i = i + 1
    j = j + 1
return i + x == len(word) and j == len(abbr)
```

The invariant is that `word[0:i]` matches `abbr[0:j]`, where each number consumed so far stood for a skipped block and `x` is the number being read. A digit only extends the current skip, and a letter is matched only after the skip is applied, so every accepted prefix is a genuine abbreviation. The final test forces the whole abbreviation and the whole word to be used, including a number at the very end.

## Complexity

- **Time:** `O(len(word) + len(abbr))` - each pointer moves forward; a skip is applied in one step.
- **Space:** `O(1)`.

## Edge cases

- `word = "hi", abbr = "2"`: the trailing number matches the remaining length, returns `true`.
- `word = "a", abbr = "2"`: the skip overshoots, `i + x != len(word)`, returns `false`.
- `abbr = "0"` or `"01"`: rejected as an empty block or a leading zero.
- `word = "apple", abbr = "a2e"`: after `a` and two skipped letters, `p != e`, returns `false`.
- `abbr` with letters left after `word` is exhausted: `j` is not at the end, returns `false`.
