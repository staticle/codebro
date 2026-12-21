Each character is replaced by the `k`-th character after it in `s`, wrapping around the end. The string has at most 100 characters while `k` can be $10^4$, so `k` is usually larger than the string: the index must be reduced modulo `n`, and "the k-th character after" must be interpreted as `(i + k) % n`, not `i + k`. The naive trap is walking `k` steps per character (harmless here, but wrong as soon as `k` is taken literally past the end) or writing into the same buffer that is being read, where an already-encrypted character is read again.

## Approach

- Let `n = len(s)`.
- For each index `i`, the source is `s[(i + k) % n]`.
- Write into a new buffer and join it, so every read sees an original character.

```text
n = len(s)
res = new array of n characters
for i in 0 .. n - 1:
    res[i] = s[(i + k) % n]
return join(res)
```

Moving `k` steps forward from `i` in a cyclic string of length `n` lands on `(i + k) % n`: each step adds one and wraps at `n`, and modulo arithmetic composes, so doing it in one jump is the same. Since the buffer is fresh, `res[i]` is exactly the character `k` positions after the original `s[i]`, and every output position is filled once. Filling `res` from `s` rather than from itself is what makes the argument independent of the order in which positions are processed.

## Complexity

- **Time:** `O(n)` - one modulo and one copy per character.
- **Space:** `O(n)` for the result.

## Edge cases

- `k` a multiple of `n`: the string is unchanged.
- `n = 1`: the only character maps to itself for any `k`.
- `k > n`: the modulo keeps the index in range; no special case needed.
- All characters identical: the output equals the input.
- `s = "dart"`, `k = 3`: `d -> t`, `a -> d`, `r -> a`, `t -> r`, giving `"tdar"`.
