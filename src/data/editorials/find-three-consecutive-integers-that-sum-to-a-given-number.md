You are given `num` up to `10^15` and must return three consecutive integers summing to it, or an empty array. The naive trap is searching: no loop over candidate starting values is acceptable at `10^15`, and even a 64-bit-safe loop would be far too slow. The structure to exploit is that three consecutive integers are always `x - 1`, `x`, `x + 1`, so their sum is exactly `3x`. Also beware of 32-bit overflow in languages with fixed-width integers - the middle value can be around `3.3 * 10^14`.

## The key observation

`num` is a sum of three consecutive integers if and only if it is divisible by 3. If it is, the middle integer is forced: `x = num / 3`, and the answer is `[x - 1, x, x + 1]`. There is nothing to search - the representation is unique whenever it exists.

## Approach

Compute `x, mod = divmod(num, 3)`. If `mod` is nonzero, return `[]`; otherwise return `[x - 1, x, x + 1]` using 64-bit arithmetic. For `num = 0` this yields `[-1, 0, 1]`, which is accepted because the integers are not restricted to be positive.

```text
x = num / 3 (integer division)
if num % 3 != 0:
    return []
return [x - 1, x, x + 1]
```

For correctness: if `num % 3 == 0`, then `(x - 1) + x + (x + 1) = 3x = num`, so the returned triple is valid. Conversely, any three consecutive integers can be written `x - 1, x, x + 1` for their middle `x`, and their sum is `3x`, so a valid `num` must be a multiple of 3 and the middle is `num / 3` - exactly what the code returns. Hence the function returns a triple exactly when one exists, and always the right one.

## Complexity

- **Time:** `O(1)` - one division and one remainder.
- **Space:** `O(1)`.

## Edge cases

- `num = 0`: returns `[-1, 0, 1]` - negative integers are allowed.
- `num = 3`: returns `[0, 1, 2]`.
- `num = 1` or `2`: not divisible by 3, returns `[]`.
- `num = 33`: returns `[10, 11, 12]`.
- `num = 10^15`: not divisible by 3 (`10^15 mod 3 = 1`), returns `[]` - and every intermediate value stays below `2^63`.
- Languages with `int` overflow: the middle value is up to about `3.3 * 10^14`, so use `long` / `int64`.
