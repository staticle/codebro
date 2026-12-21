Given a valid IPv4 `address`, return its defanged form: every `"."` replaced by `"[.]"`, digits untouched. The constraint that matters is the guarantee that the input is a valid IPv4 address - exactly four numeric parts separated by exactly three dots - so the output is completely determined and no validation is needed.

The naive traps are small but real: using a regular expression with an unescaped `.` (which matches any character) brackets the digits as well, and building the result with repeated string concatenation in a loop copies the string each time. In languages with immutable strings, collect the pieces and join once.

## Approach

1. Walk the address character by character.
2. On `.`, append the three-character replacement `[.]`; on anything else, append the character unchanged.
3. Join and return.

```text
defangIPaddr(address):
    parts = []
    for c in address:
        if c == '.': parts.push("[.]")
        else: parts.push(c)
    return join(parts)
```

Equivalently, the reference solutions use `address.replace('.', '[.]')` or `address.split('.').join('[.]')` - both are the same per-character rule delegated to the runtime.

Each output position corresponds to one input character, transformed by the rule "dot becomes `[.]`, everything else is copied", and concatenation preserves the order. Applying that rule to every character is precisely the definition of the defanged address, so the result is correct for any input, not just valid IPv4 strings.

## Complexity

- **Time:** $O(n)$ - one pass over the address, where $n$ is its length (at most 15 for a valid IPv4 address).
- **Space:** $O(n)$ for the returned string; the reference one-liners allocate the same.

## Edge cases

- `"1.1.1.1"` - becomes `"1[.]1[.]1[.]1"`.
- `"255.100.50.0"` - multi-digit parts are copied whole.
- `"0.0.0.0"` - zeros are ordinary digits.
- Exactly three dots - guaranteed by the IPv4 constraint, so the output has exactly four parts.
- No other punctuation exists in the input - only digits and dots need handling.
- A regex-based solution must escape the dot or it corrupts digits.
