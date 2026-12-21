We are given a digit string representing a huge integer (up to $10^5$ digits, no leading zeros) and must return the largest-valued odd integer that appears as a non-empty substring, or `""` if none exists. Two traps: parsing the string into a number (it overflows every fixed-width type and makes substring enumeration pointless), and enumerating all $O(n^2)$ substrings. The key fact is that an integer is odd exactly when its last digit is odd.

## Approach

Every odd substring ends at an odd digit. Suppose the best one is `num[k..i]` with `k > 0`. Then `num[0..i]` is a longer prefix ending at the same odd digit, and prefixing digits never decreases a number's value ($p \cdot 10^{L} + x \ge x$), so it is at least as large - strictly larger here, since the input has no leading zeros. So the optimum, when it exists, is the longest prefix ending in an odd digit: scan from the right and return everything up to and including the first odd digit found.

```text
for i from len(num) - 1 down to 0:
    if num[i] is odd:
        return num[0..i]
return ""
```

A number's parity is decided by its last digit, so each prefix returned is genuinely odd, and the rightmost odd digit gives the longest such prefix. For any odd substring `num[k..i]` we have `value(num[0..i]) >= value(num[k..i])`, so no odd substring beats the returned prefix. If no odd digit exists, no odd substring exists, and `""` is correct.

## Complexity

- **Time:** $O(n)$ - one right-to-left scan; producing the returned slice costs $O(n)$.
- **Space:** $O(1)$ beyond the output.

## Edge cases

- All digits even (`"4206"`): return `""`.
- Last digit odd (`"35427"`): the whole string is returned.
- Odd digit followed by even digits (`"52"`): cut at the odd digit, returning `"5"`.
- A single even digit such as `"0"`: `""`, since 0 is even.
- Digits in the middle do not matter - only the rightmost odd one does.
- No leading zeros by constraint, so a substring starting later is never worth more than the full prefix.
