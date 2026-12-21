Given an integer `n`, decide whether it is $4^x$ for some integer $x \ge 0$. The bound is the full signed 32-bit range, so `n` may be zero or negative, and the follow-up asks for a loop-free solution. The naive solution divides by 4 repeatedly, which is correct but is exactly the loop the follow-up wants gone. The subtler trap is checking only "power of two": 2 and 8 pass that test but are not powers of four.

## The key observation

A positive number is a power of two exactly when it has a single set bit. The expression `n & (n - 1)` clears the lowest set bit, so it is zero exactly when there was just one. Powers of four are the powers of two whose bit sits at an even index, since $4^x = 2^{2x}$. The mask `0xAAAAAAAA` has a one in every odd bit position (1, 3, 5, ..., 31), so requiring `(n & 0xAAAAAAAA) == 0` forces the single bit into an even position.

## Approach

1. Reject `n <= 0` first. Both bit tests are meaningless outside the positive range: `0 & -1` is 0, and the most negative 32-bit value has a single bit set in two's-complement form, so each would pass the power-of-two test.
2. Test `(n & (n - 1)) == 0` for a single set bit.
3. Test `(n & 0xAAAAAAAA) == 0` to require that bit at an even index.

```text
if n <= 0:
    return false
if n & (n - 1) != 0:
    return false
return (n & 0xAAAAAAAA) == 0
```

For `n > 0`, the first test leaves `n` with exactly one set bit, say at index `b`, so `n = 2^b`. The mask test is zero if and only if `b` is even, write `b = 2x`, giving `n = 4^x`. Conversely, `4^x = 2^{2x}` has one bit at the even index `2x`, so it passes all three tests. The guard is what makes the two bit tests sound, since neither says anything useful about non-positive values.

## Complexity

- **Time:** `O(1)` - two bitwise operations and comparisons.
- **Space:** `O(1)`.

## Edge cases

- `n = 1`: $4^0$; the single bit is at index 0, returns `true`.
- `n = 0`: returns `false` because of the guard; without it the bit trick would say `true`.
- `n < 0`: returns `false`; in particular `-2^31` passes the power-of-two test as a raw bit pattern.
- `n = 2` or `n = 8`: powers of two with an odd bit index, rejected by the mask.
- `n = 16`, `64`, `1024`: accepted.
- `n = 2^31 - 1`: many bits set, rejected by the first test.
