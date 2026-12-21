Digits are laid out as the concatenation `123456789101112...`, and we want the `n`-th character. The naive trap is building that string, or walking the numbers, until `n` characters exist: `O(n)` time and memory, hopeless at `n = 2^31 - 1`. The fix is to count digits per block by number length - 9 one-digit numbers, 90 two-digit numbers, 900 three-digit numbers, and so on - and jump whole blocks at once.

## Approach

1. Start with `k = 1` (length of the current numbers) and `cnt = 9` (how many `k`-digit numbers there are).
2. While `k * cnt < n`, the answer lies further on: subtract `k * cnt` from `n`, then `k += 1` and `cnt *= 10`.
3. Now `n` is a 1-based offset inside the `k`-digit block. The number is `10^(k-1) + (n - 1) // k`, and the digit's offset inside that number is `(n - 1) % k`.
4. Return that character.

```text
k = 1; cnt = 9
while k * cnt < n:
    n -= k * cnt
    k += 1
    cnt *= 10
num = 10^(k - 1) + (n - 1) / k    (integer division)
idx = (n - 1) % k
return the idx-th digit of num
```

All numbers shorter than `k` digits contribute `sum over d < k of 9 * 10^(d-1) * d` digits, and the loop subtracts exactly those. The strict `<` keeps `n` inside the block when it equals `k * cnt` exactly - the last digit of the last `k`-digit number. Inside the block the numbers are `10^(k-1)`, `10^(k-1) + 1`, ..., each contributing `k` digits, so the 1-based offset `n` maps to number index `(n - 1) // k` and digit `(n - 1) % k`. Both mappings are exact, so the character returned is the `n`-th digit of the sequence.

## Complexity

- **Time:** `O(log n)` - the loop runs once per digit length, at most ten times for the 32-bit bound, and the final decimal conversion is `O(log n)`.
- **Space:** `O(log n)` for the decimal string of the answer number, `O(1)` if digits are extracted arithmetically.

## Edge cases

- `n <= 9`: the loop never runs and the answer is `n` itself.
- `n = 10`: first digit of 10, i.e. `1`.
- `n = 11`: second digit of 10, i.e. `0`.
- `n` exactly at a block end (9, 189, 2889, ...): the strict `<` keeps us in the block, giving the last digit of 9, 99, 999.
- `n = 2^31 - 1`: the block is `k = 9`, so `k * cnt` stays well inside 64-bit range.
