A decimal number given as a string must be converted to uppercase hexadecimal, then the digit `0` becomes `O` and `1` becomes `I`. The result is valid only if it consists of nothing but `A-F`, `I`, and `O`; otherwise the answer is `"ERROR"`.

The naive trap is to perform the substitutions and return the string without validating it - `"3"` would come back as `"3"` instead of `"ERROR"`. A second trap is integer width: `10^12` is about `2^40`, so 32-bit arithmetic overflows; a 64-bit integer (or a language's big integer / direct base conversion) is required.

## Approach

Parse the decimal string into an integer, format it as uppercase hexadecimal, replace `0` with `O` and `1` with `I`, then check every character against the allowed set. The reference solutions are variations of this: Python uses `hex(int(num))[2:]`, Java `Long.toHexString`, C++ a stream with `stol`, Go `fmt.Sprintf("%x")`, and C converts digit by digit while rejecting `2-9` on the fly.

```text
n = integer(num)
t = uppercase hexadecimal digits of n
t = t.replace("0", "O").replace("1", "I")
for c in t:
    if c not in {'A','B','C','D','E','F','I','O'}:
        return "ERROR"
return t
```

Why this is exactly the specification: hexadecimal digits are `0-9` and `A-F`. After the substitution, `0` and `1` have become letters, `A-F` are already valid, and `2-9` are precisely the invalid leftovers. So the post-substitution string is valid if and only if every character is in the allowed set, and the final scan accepts exactly those. If any `2-9` digit is present the answer must be `"ERROR"`, and no substitution can hide it. For a valid number, the returned string is by construction the Hexspeak representation.

## Complexity

- **Time:** `O(log16 n)` - the number of hexadecimal digits, at most 10 for `n <= 10^12`.
- **Space:** `O(log16 n)` for the converted string.

## Edge cases

- `num = "1"`: hexadecimal `1` becomes `I`.
- `num = "257"`: hexadecimal `101` becomes `IOI`.
- `num = "10"`: hexadecimal `A`, already valid, returned as `A`.
- Any digit `2-9` in the hexadecimal form: `"ERROR"` (for example `num = "3"`).
- `10^12` fits in 64 bits but not in 32 - use a 64-bit conversion.
- The input has no leading zeros, so there is no zero-padding to strip.
