Given two strings, return the longest string `x` that divides both of them, where `t` divides `s` means `s` is `t` concatenated with itself one or more times. Lengths are at most 1000, so quadratic work is affordable. The trap is trusting the lengths: `str1 = "AAAAAB"` and `str2 = "AAA"` share the prefix `"AAA"`, and 3 divides 6, yet repeating `"AAA"` produces `"AAAAAA"`, not `"AAAAAB"`. A candidate has to be checked against the actual characters, not just the lengths.

## Approach

The reference solution tries candidate lengths from largest to smallest and returns the first that works:

1. `i` runs from `min(len(str1), len(str2))` down to 1. No common divisor can be longer than the shorter string, and any common divisor is a prefix of `str1`, so `str1[:i]` covers every candidate of length `i`.
2. `t = str1[:i]` is the candidate.
3. `check(t, s)` builds a string by appending `t` while its length is below `len(s)`, then compares the result with `s`. If `len(s)` is not a multiple of `len(t)`, the built string overshoots and the comparison fails, which is correct: `t` cannot divide `s` then.
4. If `check` passes for both strings, return `t` immediately - lengths are descending, so it is the largest.
5. If no length works, return `""`.

```text
check(t, s):
    c = ""
    while len(c) < len(s):
        c += t
    return c == s

for i from min(len(str1), len(str2)) down to 1:
    t = str1[0..i)
    if check(t, str1) and check(t, str2):
        return t
return ""
```

`check` constructs exactly the shortest repetition of `t` that is at least as long as `s`. If `s` is `t` repeated $k$ times, that construction equals `s`; if it equals `s`, then `s` is by definition a repetition of `t`. So the predicate is exact, not heuristic. The loop examines every possible length a common divisor could have, in decreasing order, and stops at the first valid one; all larger lengths have already been rejected, so the returned string is maximal. When the loop finishes, no non-empty common divisor exists and the empty string is the only answer.

## Complexity

- **Time:** `O(min(m, n) * (m + n))` - up to `min(m, n)` candidates, each check costs linear time in the string it builds.
- **Space:** `O(m + n)` for the constructed comparison strings (the input strings themselves are not copied).

## Edge cases

- Identical strings: the full string divides both and is returned.
- One string a repetition of the other: the shorter one is returned.
- No common divisor, e.g. `"LEET"` and `"CODE"`: returns `""`.
- Prefix length divides but content does not, e.g. `"AAAAAB"` and `"AAA"`: rejected by `check`.
- Single-character strings: `"A"` and `"A"` return `"A"`; `"A"` and `"B"` return `""`.
