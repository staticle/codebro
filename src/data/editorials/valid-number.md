This is a parsing problem with a precise grammar: an optional sign, then either an integer or a decimal mantissa, then an optional exponent `e`/`E` with its own optional sign and required integer. The difficulty is that the rules interact - a dot is legal before the exponent but not after it, a sign is legal at the start and immediately after `e` but nowhere else, and digits are required somewhere in the mantissa and after the exponent. The naive traps are a single regex nobody can verify or a float conversion: `float()` accepts `"nan"`, `"inf"` and surrounding whitespace, and the input alphabet here excludes those but includes `"."`, `"e"`, `"+"` and `"-"`, which must all be rejected.

## Approach

The reference solution is a one-pass scanner with a few state counters:

- Skip an optional leading `+`/`-`. If the string ends there, reject.
- Reject a leading dot that is followed by the end or by an exponent character: `.` and `.e5` have no digits at all.
- Scan from the current index with `dot` and `e` counters. A dot is legal only if no dot and no exponent have been seen. An `e`/`E` is legal only if no exponent has been seen, something precedes it (`j != i`), and it is not the last character; after it, an optional sign is consumed and must not be last. Anything that is not a digit is rejected.
- If the scan completes, the string is valid.

```text
i = 0
if s[0] is '+' or '-':
    i = 1
if i == n:
    return false
if s[i] == '.' and (i + 1 == n or s[i+1] is 'e' or 'E'):
    return false

dot = e = 0
j = i
while j < n:
    c = s[j]
    if c == '.':
        if e or dot:
            return false
        dot = 1
    else if c == 'e' or c == 'E':
        if e or j == i or j == n - 1:
            return false
        e = 1
        if s[j+1] is '+' or '-':
            j += 1
            if j == n - 1:
                return false
    else if c is not a digit:
        return false
    j += 1

return true
```

The scan maintains that the prefix consumed so far is a valid mantissa when `e == 0`, and a valid mantissa followed by `e`, an optional sign and a nonempty run of digits when `e == 1`. The counters enforce at most one dot (and only before the exponent) and at most one exponent. The `j == i` check forces at least one mantissa character before `e` - the leading-dot check already guarantees a dot alone is not enough - and the two "not last" checks force at least one digit after the exponent. Every other character is required to be a digit, so a completed scan means the whole string matches the grammar.

## Complexity

- **Time:** `O(n)` - one pass over at most 20 characters.
- **Space:** `O(1)` - three indices and two counters.

## Edge cases

- `"0"`: valid.
- `"."`, `"+"`, `"e"`: rejected (no digits).
- `"-."`: rejected by the leading-dot rule.
- `"4."`: accepted - a trailing dot with digits before it is a decimal number.
- `".9"`: accepted - a dot followed by digits.
- `"1e"`, `"1e+"`: rejected - the exponent has no digits.
- `"1e2.3"`: rejected - the dot comes after the exponent.
- `"95a54e53"`: rejected - letter other than `e`/`E`.
- `"1e2e3"`: rejected - a second exponent.
