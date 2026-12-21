Decide whether a signed 32-bit integer is `3^x` for some integer `x`. The traps are numeric rather than algorithmic: logarithms misclassify values near powers of three because `log(3^x)/log(3)` is not exact in floating point (it can come out as `4.999...` for 243), and loops written as `while n > 1` mishandle `0` and negatives, which can never be powers of three.

## Approach

Repeatedly divide by three while the value is larger than two:

```text
while n > 2:
    if n % 3 != 0:
        return false
    n = n / 3
return n == 1
```

The loop leaves `n` in `{..., -1, 0, 1, 2}`. Only `1` is a power of three: `3^0 = 1`. `0`, negatives and `2` are not; `1` skips the loop and returns true. Integer division is exact whenever `n % 3 == 0`, so no precision is lost.

The follow-up asks for no loop. The largest power of three in the signed 32-bit range is `3^19 = 1162261467`. Since 3 is prime, the only positive divisors of `3^19` are powers of three, so `n > 0 && 1162261467 % n == 0` is an `O(1)` test.

The invariant is that the current `n` times `3^c` equals the original value, for the `c` divisions done so far. If the current `n` is not divisible by 3 and is greater than 1, no further division can reach 1, and since `3^x` for `x >= 1` is divisible by 3, it is not a power. If the loop reaches `n == 1`, the original was `3^c`. Values at most 2 are decided directly by `n == 1`, which accepts `3^0` and rejects `0`, `2` and negatives.

## Complexity

- **Time:** `O(log_3 n)` divisions - at most 19 for a 32-bit integer, hence `O(1)`; the follow-up is a single modulo.
- **Space:** `O(1)`.

## Edge cases

- `n = 1`: true (`3^0`), the loop is skipped.
- `n = 0` or negative: false - the loop is skipped and `n == 1` fails.
- `n = 2`: false - `2 % 3 != 0`.
- `n = 3^19 = 1162261467`: true, and it is the largest accepted value.
- `n = 2^31 - 1`: false - not divisible by 3.
