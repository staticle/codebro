Decide whether a string is a valid decimal number: an optional sign, a mantissa of digits with an optional decimal point, and an optional exponent `e`/`E` followed by an optionally signed integer. Examples that are numbers: `"+100"`, `"5e2"`, `"-123"`, `"3.1416"`, `"0123"`, `"-1E-16"`. Examples that are not: `"12e"`, `"1a3.14"`, `"1.2.3"`, `"+-5"`, `"12e+5.4"`. The naive traps are regexes that forget that `.1` and `1.` are valid while `.` alone is not, and validating with a language's float parser, which accepts `inf`, `nan` and hex forms the problem rejects.

## Approach

Trim the surrounding spaces with two indices, then scan once with three boolean flags: `digit` (a digit has been seen since the start or since the last exponent), `dot` (a decimal point has been seen), and `e` (an exponent has been seen). Each character must extend a valid prefix or the string is rejected.

```text
i = 0; j = len(s) - 1
while i < j and s[i] == ' ': i++
while i <= j and s[j] == ' ': j--
if i > j: return false
digit = dot = e = false
while i <= j:
    c = s[i]
    if c is '+' or '-':
        if i > 0 and s[i-1] not in {' ', 'e', 'E'}: return false
    else if c is a digit:
        digit = true
    else if c == '.':
        if dot or e: return false
        dot = true
    else if c == 'e' or c == 'E':
        if not digit or e: return false
        e = true
        digit = false
    else:
        return false
    i++
return digit
```

## Correctness

Invariant: after processing a prefix, the flags record that the prefix is a valid number prefix with a mantissa digit seen (`digit`), at most one dot (`dot`), and at most one exponent (`e`). A sign is legal only where a number may begin: at index 0 or after a space or an exponent marker - any other position is rejected. A dot is rejected after another dot or an exponent. An exponent is rejected without a mantissa digit and after a previous exponent, and it resets `digit` so that a digit must follow. Any other character is rejected. Requiring `digit` at the end rejects `"1e"`, `"."`, `"e5"` and `"+"`; the space trimming rejects strings that are only spaces and makes interior spaces fail the final `else`.

## Complexity

- **Time:** `O(n)` - one pass over the trimmed range.
- **Space:** `O(1)` - three flags and two indices.

## Edge cases

- `"1."` and `".1"` are valid; `"."` is not.
- `"1e"` is invalid (no exponent digits); `"e5"` is invalid (no mantissa).
- `"+-5"` is invalid - the second sign follows `-`, not a space or `e`.
- `"12e+5.4"` is invalid - a dot after the exponent.
- `" 1 "` is valid; `"1 2"` is not (interior space); `" "` is not.
- `"1e5e5"` is invalid - only one exponent.
- Empty string: the trim leaves `i > j` and returns false.
