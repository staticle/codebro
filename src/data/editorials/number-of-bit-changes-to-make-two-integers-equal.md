`n` and `k` are positive integers up to 10^6. The only move is clearing a 1-bit of `n`, and the task is the number of moves needed to make `n == k`, or -1 when it is impossible. The trap is to compare the binary representations and count all differing positions: positions where `n` has 0 and `k` has 1 can never be fixed, because no operation ever sets a bit.

## The key observation

`k` is reachable iff every 1-bit of `k` is also a 1-bit of `n`, that is `(n & k) == k`. When that holds, the bits that must change are exactly the positions where `n` has 1 and `k` has 0, whose count is the popcount of `n ^ k` - equivalently `popcount(n) - popcount(k)`, since `k`'s set bits are a subset of `n`'s.

## Approach

Check the mask condition first and return -1 if it fails. Otherwise count the set bits of the XOR. The reference uses a builtin popcount where the language has one, and a shift loop (`count += x & 1; x >>= 1`) in the languages without one - both count the same thing.

```text
if (n & k) != k:
    return -1
return number of 1 bits in (n ^ k)
```

Necessity: a cleared bit stays 0 forever, so any bit set in `k` must already be set in `n`; if not, the goal is unreachable. Sufficiency and minimality: when the mask condition holds, every position with `n = 1, k = 0` must be cleared at least once (it is the only way to make it 0), every such position needs exactly one clear, and no other position may be cleared (a bit of `k` would be destroyed, and setting it back is impossible). Clearing exactly those positions reaches `k`, so the popcount of the XOR is both achievable and a lower bound.

## Complexity

- **Time:** `O(1)` with a hardware popcount, `O(log n)` with the shift loop (at most 20 bits here).
- **Space:** `O(1)`.

## Edge cases

- `n == k`: the XOR is 0 and the answer is 0.
- `n = 14 (1110), k = 13 (1101)`: `n & k = 1100 != 1101`, so -1.
- `n = 13 (1101), k = 4 (0100)`: mask holds, `1101 ^ 0100 = 1001`, answer 2.
- `n = 21, k = 21`: 0.
- `k = 0`: the mask condition is trivially true and the answer is `popcount(n)`; the constraints keep `k >= 1`, but the formula covers it.
