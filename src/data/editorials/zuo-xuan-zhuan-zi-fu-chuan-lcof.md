Move the first `k` characters of a string to its end: `"abcdefg"` rotated left by 2 becomes `"cdefgab"`. Here `1 <= k < s.length <= 10000` (the statement calls the count `k`, the signature calls it `n`). The naive trap is rotating one character at a time, copying the whole string `k` times - correct but `O(k · L)` work and allocation.

## Approach

The reference slices the string in two and concatenates the halves in the opposite order: `s[n:]` is everything from position `n` to the end, and `s[:n]` is the prefix of length `n`. Putting the suffix first and the prefix second is exactly a left rotation by `n`.

- `s[n:]` - the `L - n` characters that stay at the front, in order.
- `s[:n]` - the `n` characters that wrap around to the back.

```text
return s[n:] + s[:n]
```

Because `1 <= n < L`, both slices are non-empty, though the expression is also correct for `n = 0` (identity) and `n = L` (identity again, since a full rotation returns the original string).

A classic in-place alternative is three reversals: reverse the prefix, reverse the suffix, then reverse the whole string. It avoids the second buffer in languages with mutable character arrays, but it does the same total amount of character work; the reference picks the simpler slicing form.

The concatenation contains every character of `s` exactly once: characters `0..n-1` appear in the second part and characters `n..L-1` in the first. Relative order inside each part is unchanged, and the only reordering is that the prefix moved after the suffix - precisely the definition of a left rotation by `n`.

## Complexity

- **Time:** `O(L)` - each character is copied into a slice and then into the result.
- **Space:** `O(L)` for the returned string, plus the temporary slices in most languages.

## Edge cases

- `n = 1`: the first character moves to the end.
- `n = L - 1`: only the last character stays at the front.
- Repeated characters (`"aaab"` with `n = 2` gives `"abaa"`): slicing does not depend on characters being distinct.
- If `n` could exceed `L`, rotate by `n % L`; the stated constraint rules that out.
- Multibyte text: in UTF-16 hosts, slicing by code unit can split a surrogate pair; the inputs here are ordinary characters.
