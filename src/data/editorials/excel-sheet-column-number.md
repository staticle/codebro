This is the inverse of column-title conversion: given uppercase letters such as `AB`, return 28. The alphabet is bijective base 26, with `A = 1` rather than `0`, and the constraint caps the string at 7 letters, so the result always fits a signed 32-bit integer. The naive trap is treating `A` as the zero digit: then `A` would be 0, `Z` would be 25, and `AA` would collapse to 0, indistinguishable from the empty title.

## Approach

Read the title left to right, keeping a running value. Each new letter shifts the accumulated value one place to the left in base 26 (`ans * 26`) and adds its 1-based digit `c - 'A' + 1`.

```text
ans = 0
for c in columnTitle:
    ans = ans * 26 + (ord(c) - ord("A") + 1)
return ans
```

For `AB`: `0 * 26 + 1 = 1`, then `1 * 26 + 2 = 28`.

Let `d(c)` be the 1-based digit of letter `c`. After processing a prefix of length `L`, `ans` equals $\sum_{t=0}^{L-1} d(t) \cdot 26^{L-1-t}$, which is exactly the column value of that prefix. Appending the next letter multiplies every earlier term by 26 and adds the new digit - precisely the induction step the loop performs. Starting from 0 (the empty prefix), the final value is the value of the whole title. Equivalently, the loop is Horner's rule for evaluating a polynomial in 26 whose coefficients are the letter digits. This matches how spreadsheets number columns: `Z` is 26, so `AA` rolls over to 27.

## Complexity

- **Time:** `O(L)` - one constant-time step per letter, `L <= 7`.
- **Space:** `O(1)` - a single accumulator.

## Edge cases

- `"A"`: 1, `"Z"`: 26.
- `"AA"`: 27 - the rollover case that breaks 0-based reasoning.
- `"FXSHRXW"`: 2147483647, the maximum, still within `int`.
