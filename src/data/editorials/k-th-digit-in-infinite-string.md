The infinite string concatenates blocks: block `b` holds the integers `10b` through `10b + 9`, appended in increasing order when `b` is even and decreasing when `b` is odd. With `k` up to 10^15, materializing the string (10^15 digits) or walking digits one at a time is impossible; the answer must be located arithmetically.

## The key observation

Digits come in length groups. The one-digit block is `1..9` (9 characters); for each `d >= 2`, exactly `9 * 10^(d-2)` blocks of `d`-digit numbers follow, and each block contributes `10 * d` characters (ten numbers of `d` digits). So the string is a sequence of fixed-size groups: subtract group sizes to find which digit-length group contains `k`, then locate the block, the number inside it, and the digit inside that number.

## Approach

- If `k <= 9`, return `k` (the first block).
- Otherwise subtract 9 and walk `d = 2, 3, ...`: while `k` exceeds `cnt * size`, where `cnt = 9 * 10^(d-2)` blocks each hold `size = 10 * d` characters, subtract it and advance `d`; `start = 10^(d-2)` is the first block index with `d`-digit numbers.
- `b = start + (k-1) // size` is the block; `pos = (k-1) % size` the offset inside it.
- `i = pos // d` selects the number: `10b + i` when `b` is even (increasing), `10b + 9 - i` when odd (decreasing).
- Return `str(num)[pos % d]`.

```text
if k <= 9: return k
k -= 9; d = 2; start = 1
loop:
    cnt = 9 * 10^(d-2); size = 10 * d
    if k <= cnt * size: break
    k -= cnt * size; d += 1; start *= 10
b = start + (k-1) // size
pos = (k-1) % size
i = pos // d
num = 10*b + i if b even else 10*b + 9 - i
return str(num)[pos % d]
```

The first 9 characters are exactly the one-digit block, and every later group covers precisely the `d`-digit numbers block by block, so subtracting group sizes leaves a `k` in `1..cnt*size` inside a unique group. Within a group, blocks are contiguous and ordered, so `(k-1) // size` is the block's offset from `start` and `(k-1) % size` its character offset; the parity of `b` picks increasing or decreasing, and `pos // d`, `pos % d` pick the number and the digit. For `k = 15`: after subtracting 9, `k = 6` lands in group `d = 2`, block `b = 1` (decreasing: 19, 18, 17, ...), offset 5, so the number is `19 - 2 = 17` and the digit is `'7'`.

## Complexity

- **Time:** `O(log k)` - the group loop runs about 16 times for `k <= 10^15`.
- **Space:** `O(1)` plus the string of a single number.

## Edge cases

- `k <= 9`: the first block is returned directly.
- Group boundaries: `(k-1)` indexing makes `k` exactly at a group end land on the last character of that group.
- `k = 10^15`: needs 64-bit arithmetic; Python is exact, JavaScript stays inside the safe-integer limit.
- Odd blocks are decreasing: the first number of block `b` is `10b + 9`, e.g. block 1 starts at 19.
