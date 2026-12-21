Starting from `n`, the two allowed operations are flipping bit 0, or flipping bit `i` when bit `i-1` is 1 and all bits below it are 0. We must reach 0 in the fewest operations, with `n` up to `10^9`. The naive trap is BFS over the values: the state space is too large, and the answer actually has a closed form. The reference solution computes it with a three-line XOR loop, which is the inverse Gray code of `n`.

## The key observation

Write `G(m) = m ⊕ (m >> 1)` for the binary reflected Gray code. Consecutive Gray values differ in exactly one bit - the lowest set bit of the index - and that bit is always one the allowed operations can flip. Conversely, from any value at most two legal flips exist, and they are exactly the neighbors in this Gray sequence. So the reachable states form a single path `G(0), G(1), G(2), ...` through all values, and the minimum number of operations from `n` to 0 is the position of `n` on that path: the unique `m` with `G(m) = n`.

## Approach

The inverse of the Gray transform is a prefix XOR: `m = n ⊕ (n >> 1) ⊕ (n >> 2) ⊕ ...`. The reference computes exactly that.

```text
ans = 0
while n > 0:
    ans ^= n
    n >>= 1
return ans
```

Each iteration XORs the current suffix of bits into the answer and then shifts the top bit away, so the result is `n ⊕ (n >> 1) ⊕ (n >> 2) ⊕ ...`. This prefix XOR inverts `G`: applying `G` to it collapses adjacent terms pairwise and leaves the original value. Since the operation graph is the Gray path, the distance from `n` to 0 equals the index of `n` in that path, which is precisely this inverse. For example `n = 6` (`110`) gives `6 ⊕ 3 ⊕ 1 = 4`, matching the example's four operations.

## Complexity

- **Time:** `O(log n)` - one iteration per bit.
- **Space:** `O(1)` - a single accumulator.

## Edge cases

- `n = 0`: the loop does not run and returns 0.
- Powers of two: `n = 2^k` returns `2^(k+1) - 1`, the long climb to `11...1` and back down.
- `n = 1`: returns 1, one flip of bit 0.
- The answer for `n <= 10^9` stays below `2^30`, so it fits in a 32-bit integer.
