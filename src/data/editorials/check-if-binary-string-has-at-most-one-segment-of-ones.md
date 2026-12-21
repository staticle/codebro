A binary string that starts with `1` and has no leading zeros: decide whether its ones form at most one contiguous block. The direct approach is to scan the runs and count them, which is fine but carries state. The sharper observation is that a second block can only appear after the string has returned to zero, so the answer is `false` exactly when some `0` is followed by a `1` - that is, when the two-character pattern `01` occurs somewhere. With no leading zeros, one pattern check decides the whole problem.

## Approach

- Scan adjacent positions from left to right.
- If any `s[i] == '0'` is immediately followed by `s[i+1] == '1'`, return `false`.
- If the scan finishes without such a pair, return `true`.

The reference solutions use the language's substring search instead of an explicit loop - `'01' not in s` in Python, `!s.contains("01")` in Java, `s.find("01") == -1` in C++ - which is the same predicate in `O(n)`.

```text
for i in 0 .. n-2:
    if s[i] == '0' and s[i+1] == '1':
        return false
return true
```

If `01` occurs at index `i`, then position `i + 1` is a one that comes after a zero, while the first character is a one, so the one at `i + 1` cannot belong to the first block - there are at least two blocks. Conversely, if there are at least two blocks, look at the first `1` of the second block: the character before it must be a `0` (it is the end of the gap between blocks), so `01` occurs there. This gives the equivalence "no `01`" iff "at most one block", and the scan decides exactly the former. The first character being `1` is what makes the argument one-directional and simple; a string with leading zeros would need a different rule.

## Complexity

- **Time:** `O(n)` - a single left-to-right pass (string search is linear in the worst case).
- **Space:** `O(1)` - only the position index is needed.

## Edge cases

- `"1"`: there is one block, `true`.
- `"11"`: still one block, `true`.
- `"10"`: the ones stop at the zero, one block, `true`.
- `"1001"`: a zero is followed by a one, two blocks, `false`.
- `"101"`: two blocks separated by a single zero, `false`.
- The constraint `s[0] == '1'` guarantees at least one one, so there is no ambiguity about an all-zero string.
- Since `n <= 100`, any linear check is trivially fast; the value of the observation is correctness, not constant factors.
