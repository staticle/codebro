Split the sentence into words and replace each word that is a price - a `$` followed by one or more digits - with the same price after `discount` percent is taken off, formatted with exactly two decimals. The sentence can be $10^5$ characters, so one linear pass is the goal. Traps: misclassifying words (`"5$"`, `"$"`, `"$1e5"` are not prices), reformatting only when the discount is non-zero (a 0% discount still normalizes `$5` to `$5.00`), and binary floating-point formatting of values like `$0.1`.

## Approach

1. Split on single spaces. The constraints promise no leading or trailing spaces and single separators, so joining with one space restores the sentence exactly.
2. A word is a price iff it starts with `$`, has at least one more character, and every remaining character is a digit.
3. Parse the digits as an integer (up to 10 digits, so 64-bit).
4. Multiply by `(100 - discount) / 100` and format to two decimals with a `$` prefix.
5. Append non-prices unchanged and join.

```text
out = []
for w in split(sentence, ' '):
    if w[0] == '$' and w[1:] is non-empty and all digits:
        w = '$' + format(int(w[1:]) * (100 - discount) / 100, two decimals)
    out.append(w)
return join(out, ' ')
```

The exact-integer variant used by the Rust solution avoids floating point entirely: `cents = price * (100 - discount)`, then print `cents / 100` and `.` followed by `cents % 100` padded to two digits. Both agree for all valid inputs; the integer form is the safer one when formatting must be exact.

Correctness: the classification matches the definition word by word - `$` plus digits - so exactly the price words are rewritten and all others (including `"$"`, `"100"`, `"$1e5"`) pass through untouched. For a price word, `price * (100 - discount) / 100` is precisely the price after the discount, and two-decimal formatting emits the required representation. Joining with single spaces reproduces the original separators.

## Complexity

- **Time:** `O(L)` - each character is examined once, where `L` is the sentence length.
- **Space:** `O(L)` - the output words.

## Edge cases

- `"$"` alone: no digits after the sign, left unchanged.
- `"5$"`: the sign is not first, unchanged.
- `"$1e5"`: contains a non-digit, unchanged.
- 100% discount: every price becomes `"$0.00"`.
- 0% discount: prices are still reformatted, e.g. `"$7"` becomes `"$7.00"`.
- Prices with 10 digits: fit in 64-bit but overflow 32-bit when multiplied by 100.
- Adjacent price words: each is handled independently.
