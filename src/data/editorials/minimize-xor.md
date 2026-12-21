We must build `x` with exactly `popcount(num2)` set bits while minimizing `x XOR num1`. Both inputs are at most `10^9`, so 30 bits (`0..30`) are enough. The naive trap is enumerating all `x` with the required popcount, or flipping bits greedily from the top without tracking the bit budget - neither survives when `num2` has many bits and `num1` needs both copied and newly placed ones.

## The key observation

XOR is dominated by the highest differing bit: one mismatch at bit `i` outweighs every possible difference below it. So `x` should agree with `num1` wherever the budget allows, starting from `num1`'s highest set bits. Only after every set bit of `num1` is copied (or the budget is exhausted) should the remaining bits be placed, and then the cheapest positions are the lowest bits where `num1` has `0`.

## Approach

- Let `cnt` be the number of set bits in `num2` and start `x = 0`.
- Scan bits from `30` down to `0`: whenever bit `i` of `num1` is set and `cnt > 0`, set it in `x` and decrement `cnt`. This copies `num1`'s most valuable bits.
- If `cnt` remains, scan bits from `0` upward: whenever bit `i` of `num1` is `0`, set it in `x` and decrement `cnt`. These flips cost the least.
- Return `x`.

```text
cnt = popcount(num2)
x = 0
for i = 30 down to 0:
    if bit i of num1 is 1 and cnt > 0:
        x |= 1 << i
        cnt -= 1
for i = 0 while cnt > 0:
    if bit i of num1 is 0:
        x |= 1 << i
        cnt -= 1
return x
```

The first loop keeps the invariant that `x` equals `num1` on the highest `min(popcount(num2), popcount(num1))` set bits of `num1`, so on all higher bits the XOR is zero and cannot be improved. If the budget is smaller than `popcount(num1)`, any other choice must spend a bit at a position where `num1` is `1` but lower than one we kept, or where `num1` is `0`, making the highest mismatch higher and the XOR larger. If the budget is larger, all of `num1`'s ones are matched and the second loop sets `num1`'s lowest zero bits; moving any extra bit higher would turn a zero XOR bit into a mismatch with a larger value. Hence `x` has exactly `popcount(num2)` set bits and no same-popcount value XORs smaller.

## Complexity

- **Time:** `O(log max(num1, num2))` - at most 31 iterations per loop.
- **Space:** `O(1)`.

## Edge cases

- `popcount(num2) == popcount(num1)`: every set bit is copied and `x = num1`, so the XOR is `0`.
- `popcount(num2) > popcount(num1)`: leftover bits go to the lowest zero positions.
- `popcount(num2) < popcount(num1)`: only the highest ones of `num1` are kept.
- `num1` with a zero bit already at position `30`: the second loop may never need it because at most 30 bits are requested.
- `num1 = num2 = 1`: `x = 1`.
