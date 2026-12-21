Change at most one digit, `6 -> 9` or `9 -> 6`, to maximize the number. Flipping a `9` to a `6` can only decrease the value, so the only useful move is turning some `6` into a `9`, and among several `6`s the leftmost one is best: a digit at position $p$ from the right is worth $10^p$, so the gain is $3 \cdot 10^p$, largest for the most significant `6`. The reference turns this into string manipulation: render the number, replace the first `'6'` with `'9'`, parse it back.

## Approach

1. Convert `num` to its decimal string.
2. Scan from the left; on the first `'6'`, change it to `'9'` and stop. Python's `replace("6", "9", 1)` does exactly this, C++ breaks after the first change, and Java uses `replaceFirst`.
3. Parse the string back to an integer.

```text
s = decimal digits of num
for i = 0 .. len(s)-1:
    if s[i] == '6':
        s[i] = '9'
        break
return integer(s)
```

Any valid result is `num` with zero or one digit changed. Flipping `9 -> 6` lowers the value, so an optimal change either does nothing or flips a `6` to `9`. Among `6 -> 9` flips, the gain is $3 \cdot 10^p$ for a `6` at position $p$ from the right; the leftmost `6` has the largest $p$, hence the largest gain. The algorithm flips exactly that digit, or nothing when no `6` exists, so it returns the maximum. Replacing only the first occurrence is what enforces "at most one" change.

## Complexity

- **Time:** `O(d)` - one pass over the digits.
- **Space:** `O(d)` for the string copy, where `d ≤ 5`.

## Edge cases

- No `6` (`9999`): unchanged.
- Single `6`: becomes `9`.
- Single `9`: unchanged.
- `9669` becomes `9969`: only the second digit changes.
- `9996` becomes `9999`: the `6` is last but still the only one.
- All `6`s (`6666`) become `9666`: only the leading digit flips.
