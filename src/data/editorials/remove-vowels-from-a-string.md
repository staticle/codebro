Given a string `s` of lowercase letters, return a new string containing exactly the characters of `s` that are not one of `a`, `e`, `i`, `o`, `u`, in their original order. Because `s` is guaranteed to be lowercase, there is no case folding to handle, and `y` is not a vowel here. The naive trap is deleting characters in place: every deletion shifts the tail, giving `O(n^2)` work, and the loop index has to be adjusted after each removal. With `n <= 1000` that still passes, but a single filter pass is simpler and linear.

## Approach

- Choose an output container: a growable builder (`StringBuilder`, `[]rune`, `string`) or a functional filter, depending on the language.
- Walk `s` once, left to right.
- If the character is not in the vowel set `{a, e, i, o, u}`, append it.
- Return the accumulated result.

The Python, Kotlin, Rust, TypeScript and JavaScript references express this as a comprehension/filter or a regex replacement of `[aeiou]` with the empty string; the Java, C++, Go, PHP, Ruby, C and Swift references spell out the same loop. The C version allocates `len + 1` bytes and terminates with `'\0'`.

```text
out = empty string
for c in s:
    if c not in {a, e, i, o, u}:
        out.append(c)
return out
```

The result is correct because a character is kept exactly when it is not a vowel, so the output contains precisely the non-vowel characters of `s`. Iterating left to right and appending preserves their relative order, and the transformation is complete when every character has been examined.

## Complexity

- **Time:** `O(n)` - one pass with `O(1)` amortized appends.
- **Space:** `O(n)` - the output itself (the input is never modified).

## Edge cases

- `"aeiou"` returns the empty string - a valid answer.
- `"leetcodeisacommunityforcoders"` returns `"ltcdscmmntyfrcdrs"`.
- A string with no vowels, such as `"xyz"`, is returned unchanged.
- Adjacent vowels and repeated consonants need no special handling.
- `y` is kept, since it is not in the vowel set.
