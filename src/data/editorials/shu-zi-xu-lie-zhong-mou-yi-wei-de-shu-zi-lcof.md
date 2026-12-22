The sequence `0123456789101112...` is the concatenation of the decimal representations of all non-negative integers, and the task is the digit at index n, with n up to 2^31 - 1. Building the string is the trap: it would be billions of characters long. The exploitable structure is that the k-digit numbers form a block of known length, `9 · 10^(k-1) · k`, so whole blocks can be skipped arithmetically.

## Approach

The reference treats n as a 1-based position in `1234567891011...`. The leading `0` of the stated sequence shifts every index by one, so for `n >= 1` the two readings agree, and `n = 0` still falls out as `0`.

1. Start with `k = 1` digits and `cnt = 9` numbers in the block.
2. While `k * cnt < n`, the answer is past this block: subtract `k * cnt` from n, increment k, and multiply cnt by 10.
3. Now n is 1-based inside the k-digit block, which starts at `10^(k-1)`. The number is `10^(k-1) + (n - 1) // k`, and the digit offset within it is `(n - 1) % k`.
4. Return that digit of that number.

```text
k = 1
cnt = 9
while k * cnt < n:
    n -= k * cnt
    k += 1
    cnt *= 10
num = 10^(k - 1) + (n - 1) // k
idx = (n - 1) % k
return digit idx of num
```

After the loop, n lies in `[1, k · cnt]`: the k-digit numbers contribute exactly `k · cnt` digits, starting right after the previous block. Within the block, number `(n - 1) // k` (zero-based) holds the digit, and `(n - 1) % k` selects it, because each number contributes exactly k consecutive digits. The block's first number is `10^(k-1)`, which gives the formula.

## Complexity

- **Time:** `O(log n)` - one iteration per digit length, at most 9 for the given bound.
- **Space:** `O(1)` arithmetic, `O(k)` if the number is converted to a string.

## Edge cases

- `n = 0`: returns `0`.
- Block boundaries: `n = 9` is `9`, `n = 10` is `1` (first digit of 10), `n = 189` is the last digit of 99, `n = 190` is the first digit of 100.
- `n = 11`: subtract 9, offset 2 in the 2-digit block, number 10, index 1, returns `0`.
- `k * cnt` reaches `8.1 · 10^9` for 9-digit numbers, which overflows 32-bit int: compare in 64-bit.
- n near `2^31 - 1`: k is 9, still far from needing the 10-digit block.
