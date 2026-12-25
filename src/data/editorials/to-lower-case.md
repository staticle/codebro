Given a string of printable ASCII characters, return it with every uppercase letter replaced by its lowercase form. The length is at most 100, so speed is not the issue; the interesting part is doing it precisely. The naive trap is to lowercase everything with a locale-aware library call and hope, or to apply a bit trick to every character without a guard - `c | 32` turns `'@'` into `` '`' `` and `'['` into `'{'`, which corrupts punctuation.`

## The key observation

In ASCII the uppercase letters occupy `65..90` (`'A'..'Z'`) and the lowercase letters `97..122` (`'a'..'z'`), differing by exactly 32, which is bit 5. Uppercase letters have bit 5 clear, lowercase letters have it set. OR-ing an uppercase letter with 32 therefore produces exactly its lowercase counterpart, while OR-ing a lowercase letter is a no-op. Other printable characters may also have bit 5 clear, so the operation is only safe behind an uppercase test.

## Approach

Walk the string one character at a time and decide per character:

- If the character is an uppercase ASCII letter (between `'A'` and `'Z'`, equivalently `isupper` for this input alphabet), replace it with `chr(ord(c) | 32)`.
- Otherwise keep it unchanged.

The C++ reference mutates the string in place with `c |= 32` inside an `'A' <= c <= 'Z'` range check; the Python reference builds a new string by joining the mapped characters with the same `isupper` guard. Both are the same algorithm: a guarded bit-set.

```text
out = ""
for c in s:
    if 'A' <= c <= 'Z':
        out += chr(ord(c) | 32)
    else:
        out += c
return out
```

Correctness is per character. If `c` is uppercase, its code lies in `65..90`, so setting bit 5 adds exactly 32 and yields the code in `97..122` of the same letter - the definition of lowercase. If `c` is not uppercase, it is copied verbatim, which is correct for lowercase letters, digits, spaces and punctuation alike. Since each output character depends only on the character at the same position, the concatenation is correct for the whole string. The guard is essential: without it, `'@'` (64) would become `` '`' `` (96) and `'['` (91) would become `'{'` (123).`

## Complexity

- **Time:** `O(n)` - one constant-time test and optional bit operation per character.
- **Space:** `O(n)` for the returned string in the immutable-string reference, or `O(1)` extra when the input is mutated in place as in C++.

## Edge cases

- Already lowercase input: every character fails the uppercase test and is copied unchanged.
- Digits, spaces and punctuation: left untouched by the guard; this is exactly where an unguarded `| 32` would fail.
- Mixed case such as `"Hello"`: only the `'H'` changes, giving `"hello"`.
- Single character: `"A"` becomes `"a"`, `"a"` stays `"a"`.
- Boundary letters: `'Z'` (90) becomes `'z'` (122); `'A'` (65) becomes `'a'` (97).
- Non-letter characters with bit 5 set, such as `` '`' ``: unchanged, since they are not uppercase letters.`
