You are given a string `s` of lowercase letters and an integer `k` with `1 <= k <= s.length`, and you must return `s` with its first `k` characters reversed. The string has at most 100 characters, so any linear method passes easily. The trap here is mechanical rather than algorithmic: a hand-rolled two-pointer swap with an off-by-one on the right boundary is exactly wrong when `k` equals the length, and the loop is unnecessary in languages that offer slicing.

## Approach

Take the prefix, reverse it, and concatenate the untouched suffix. The Python reference is a single expression, `s[:k][::-1] + s[k:]`. The TypeScript, JavaScript, PHP and Kotlin references do the same thing with substring/split, reverse and join operations. The C reference does the equivalent by hand: copy the string, then swap `res[l]` and `res[r]` for `l < r` across `[0, k-1]`, clamping `r` to the last index in case `k` reaches the string length.

```text
return reverse(s[0 .. k-1]) + s[k .. n-1]
```

The prefix slice contains exactly the first `k` characters and nothing else. Reversing it permutes exactly those characters, and the suffix is copied verbatim, so the result is `s` with the prefix reversed and no character lost or duplicated. The two-pointer version maintains the same invariant in place: each swap exchanges positions `l` and `r` symmetric about the center of `[0, k-1]`, which is the definition of reversal, and the loop stops at `l >= r`, leaving the middle character untouched when `k` is odd. The clamp `r = min(k - 1, n - 1)` only matters if `k` could exceed the length, which the constraints forbid, so it is defensive rather than load-bearing.

## Complexity

- **Time:** $O(k)$ for the reversal; $O(n)$ overall including the copy/concatenation of the result.
- **Space:** $O(n)$ for the returned string in the slicing languages; $O(1)$ extra beyond the copy in the C version.

## Edge cases

- `k = 1`: reversing a single character is the identity, so `"hey"` stays `"hey"`.
- `k = s.length`: the whole string reverses, `"xyz"` becomes `"zyx"`.
- A one-character string: the only valid `k` is 1 and the answer is that character.
- `k` is guaranteed to be at most the length, so slicing languages need no bounds check; the C version clamps anyway.
- The suffix is never touched, so characters at and after position `k` keep their original order.
