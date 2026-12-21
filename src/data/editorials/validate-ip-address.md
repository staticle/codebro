Given `queryIP`, classify it as `"IPv4"`, `"IPv6"` or `"Neither"`. The input contains only English letters, digits, `'.'` and `':'`, so the task is purely structural: decide which grammar, if any, the string matches.

The naive trap is a loose regex or a parse-based check. `int(t)` happily accepts `"+1"` and surrounding whitespace, a regex like `\d+\.\d+\.\d+\.\d+` accepts `"256.256.256.256"` and `"192.168.01.1"`, and splitting can lie about trailing separators: most `split` implementations drop trailing empty fields, so `"1.1.1.1."` can look like four valid parts - the Java reference checks `endsWith(".")` explicitly for exactly this reason.

## The key observation

The two grammars are disjoint and each is a conjunction of local checks on the separated parts:

- **IPv4:** exactly 4 dot-separated parts; each part is non-empty, all digits, has no leading zero unless it is exactly `"0"`, and is at most 255.
- **IPv6:** exactly 8 colon-separated parts; each part is 1 to 4 hexadecimal digits (leading zeros allowed).

Nothing else is accepted - no `::` compression, no IPv4-mapped forms - because the problem defines the fixed eight-group form.

## Approach

Write two predicates and try them in order:

```text
is4(s):
    parts = s.split(".")
    if len(parts) != 4: return false
    for t in parts:
        if t is empty: return false
        if len(t) > 1 and t[0] == "0": return false
        if not all digits: return false
        if int(t) > 255: return false
    return true

is6(s):
    parts = s.split(":")
    if len(parts) != 8: return false
    for t in parts:
        if len(t) < 1 or len(t) > 4: return false
        if any char not in "0123456789abcdefABCDEF": return false
    return true

if is4(queryIP): return "IPv4"
if is6(queryIP): return "IPv6"
return "Neither"
```

The digit check must come before the numeric conversion, and the leading-zero check before or alongside it. The reference Python uses `t.isdigit()` plus `0 <= int(t) <= 255`; the Java version parses manually and returns `-1` for non-digits.

`is4` accepts exactly the strings of the form `x1.x2.x3.x4` with `0 <= xi <= 255` and no leading zeros: the split enforces the group count, and the per-part checks enforce each local rule (empty and non-digit parts are rejected, leading zeros are rejected except for the single digit `"0"`, and the range is checked). `is6` likewise accepts exactly eight groups of 1-4 hex characters. Since a string containing `'.'` cannot have every colon-separated part be hex-only, no string satisfies both, so the order of the checks does not affect the result.

## Complexity

- **Time:** `O(L)` - each character is examined a constant number of times.
- **Space:** `O(L)` for the split arrays (at most 8 parts).

## Edge cases

- `"0.0.0.0"` and `"192.168.1.0"` are valid IPv4; `"192.168.01.1"` and `"192.168.1.00"` are not.
- `"256.256.256.256"` fails the range check; `"1.1.1"` and `"1.1.1.1.1"` fail the count.
- `"1.1.1.1."` must be rejected - explicit trailing-separator handling is needed in languages whose split drops empty tails.
- `"2001:0db8:85a3:0:0:8A2E:0370:7334"` is valid IPv6; uppercase hex is allowed.
- `"02001:0db8:85a3:0000:0000:8a2e:0370:7334"` is invalid (5-character group).
- `"::1"`, `"2001:db8::1"` and `"2001:0db8:85a3::8A2E:037j:7334"` are all `"Neither"` - empty and non-hex groups are rejected.
