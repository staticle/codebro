Excel columns are numbered with letters only: `A` is 1, `Z` is 26, `AA` is 27, and `AZ` is 52. Converting a positive 32-bit integer to this form looks like base 26, but it is not ordinary base 26: there is no zero digit, so 26 is `Z`, not `A0`, and every position uses digits 1..26 rather than 0..25. Doing plain base-26 conversion with `A = 0` is the naive trap - it produces a phantom `A` and shifts every boundary value.

## Approach

Subtract one before extracting the digit. After `columnNumber -= 1`, the value is 0-based and `% 26` selects the last letter with `A = 0`. The quotient after `// 26` is the number of the remaining prefix, still in 1-based form, so the same step repeats. Letters are produced from least significant to most, then reversed.

```text
res = []
while columnNumber > 0:
    columnNumber -= 1
    res.append(chr(ord("A") + columnNumber % 26))
    columnNumber //= 26
return reverse(res)
```

Trace for 701: `700` gives `A + 24 = Y`, quotient 26; `25` gives `Z`, quotient 0; reversed result `ZY`.

The step is exact because removing the last letter maps a title with value `v` to a prefix with value `(v - 1) // 26`: the last letter contributes `1..26`, so `v - 1 = 26 * prefix + digit`. The loop therefore peels off the last letter, then the second-to-last, and so on, until the prefix is empty; reversing restores the original order. By induction on the number of letters, the constructed string has exactly the value `columnNumber` it started with.

## Complexity

- **Time:** `O(log26 v)` - one iteration per letter.
- **Space:** `O(log26 v)` for the letters (at most 7 for a 32-bit input).

## Edge cases

- `1`: `A`.
- `26`: `Z`; the `-1` prevents an extra `A` prefix.
- `52`: `AZ`, and `27`: `AA`.
- `2^31 - 1`: `FXSHRXW`, the largest 32-bit column.
