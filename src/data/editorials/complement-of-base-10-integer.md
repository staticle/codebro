We flip every bit of `n`'s binary representation - but only the bits that are actually part of the representation, not an infinite run of leading zeros. That is the whole difficulty: `~n` in a fixed-width integer flips the sign-extension bits too, and masking with a hard-coded 32 bits is wrong for small `n`. Since `n` is below `10^9`, at most 30 bits matter.

## Approach

Walk the bits of `n` from the least significant one while `n > 0`:

1. Extract `bit = n & 1` and set position `i` of the answer to `bit ^ 1`.
2. Shift `n` right by one and increment `i`.

The loop stops after the highest set bit, so leading zeros are never touched - exactly the desired behavior. The one special case is `n = 0`: its representation is `"0"`, whose complement is `"1"`, i.e. `1`, but the loop would not run at all. Return `1` explicitly for zero.

```text
bitwiseComplement(n):
    if n == 0: return 1
    ans = 0
    i = 0
    while n > 0:
        ans |= ((n & 1) ^ 1) << i
        n >>= 1
        i += 1
    return ans
```

An equivalent formulation, worth knowing but not what the reference does: build a mask of `bit_length(n)` ones, `mask = (1 << bit_length) - 1`, and return `n ^ mask`.

Correctness: after `i` iterations, the low `i` bits of `ans` are the complements of the low `i` bits of the original `n`, and the remaining high bits of `ans` are zero because the loop has only reached the highest set bit. When `n` becomes zero, every significant bit has been processed, so `ans` is exactly the complement of the representation. For `n = 0` the explicit return matches the one-bit representation.

## Complexity

- **Time:** `O(log n)` - one iteration per significant bit, at most about 30.
- **Space:** `O(1)` - two integers.

## Edge cases

- `n = 0`: answer `1` - the only case where the loop is empty.
- `n = 1`: answer `0`.
- Powers of two, e.g. `n = 8` (`1000`): answer `7` (`0111`).
- All ones, e.g. `n = 7`: answer `0`.
- Large `n` near `10^9`: about 30 iterations, no overflow concerns in 64-bit languages.
