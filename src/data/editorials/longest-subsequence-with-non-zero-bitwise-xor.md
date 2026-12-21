Find the length of the longest subsequence - not necessarily contiguous - whose bitwise XOR is nonzero, or `0` if no such subsequence exists. With `n <= 10^5` and values up to `10^9`, the trap is reaching for subset DP or a linear basis over the XOR structure. One global observation finishes it in a single pass: either the XOR of everything is already nonzero, or the full set misses by exactly one dropped element.

## Approach

- Compute `X`, the XOR of all elements, and count how many elements are zero.
- If `X != 0`, the whole array is a valid subsequence; return `n`.
- If `X == 0`, dropping any single element `x` changes the XOR to `X ^ x = x`. So dropping any nonzero element yields a valid subsequence of length `n - 1`.
- If every element is zero, every subsequence XORs to zero; return `0`.

```text
xor = 0; cnt0 = 0
for x in nums:
    xor ^= x
    cnt0 += (x == 0)
if xor != 0:
    return n
if cnt0 == n:
    return 0
return n - 1
```

The invariant is that the XOR of the array with one element `x` removed equals `X ^ x`, since XOR is its own inverse. When `X = 0` that equals `x` itself, so the drop-one construction succeeds exactly when some `x` is nonzero - and at least one exists unless the array is all zeros. The bounds pin the answer: with `X != 0` nothing beats `n`, and with `X = 0` the full array fails, so no subsequence is longer than `n - 1`, making `n - 1` optimal whenever a nonzero element exists.

## Complexity

- **Time:** `O(n)` - one pass.
- **Space:** `O(1)` beyond the input.

## Edge cases

- All zeros (`[0, 0, 0]`): answer `0`.
- `X = 0` with nonzero elements, e.g. `[1, 2, 3]`: answer `n - 1 = 2`; drop any one nonzero element.
- `n = 1`: answer `1` if the element is nonzero, `0` otherwise.
- Zeros elsewhere in the array are irrelevant; dropping a zero from a nonzero-XOR array changes nothing, which is why the count of zeros only matters in the all-zero case.