The gap is the distance between two consecutive 1 bits in the binary representation of `n`, measured as the difference of their bit positions. Careful reading matters: when zeros separate the two 1s, the distance is the number of zeros plus one, so a naive zero counter is off by one. The first 1 has no predecessor and must not be compared against an imaginary 1 at position 0. Only consecutive 1s count, which is exactly what scanning the bits in order gives. Since `n <= 10^9`, the representation has at most 30 bits.

## Approach

Shift `n` right one bit at a time while tracking the current bit position `cur`. Keep `pre`, the position of the previous 1, initialized to a sentinel larger than any possible position (infinity, or 100 for the 30-bit bound). Whenever the low bit is 1, the distance to the previous 1 is `cur - pre`; update the answer with it and set `pre = cur`. Then advance `cur` and shift.

The sentinel makes the first 1 harmless: `cur - pre` is negative, so the maximum is unchanged, and no separate "have I seen a 1 yet" flag is needed.

```text
ans = 0
pre = infinity
cur = 0
while n > 0:
    if n & 1:
        ans = max(ans, cur - pre)
        pre = cur
    cur += 1
    n >>= 1
return ans
```

Each iteration examines exactly one bit, from least significant to most significant, so the 1s are encountered in order and every pair of consecutive 1s is considered exactly once, with distance `cur - pre`. The maximum over those pairs is the longest gap; if there is at most one 1, no positive distance is ever recorded and the answer stays 0. Shifting stops when `n` is exhausted, so leading zeros are never counted.

## Complexity

- **Time:** `O(log n)` - one iteration per bit of `n`.
- **Space:** `O(1)` - three integer variables.

## Edge cases

- `n = 1`: one 1, no pair, returns 0.
- `n = 8` (`1000`): returns 0.
- `n = 5` (`101`): returns 2.
- `n = 22` (`10110`): pairs at distance 2 and 1, returns 2.
- `n = 6` (`110`): returns 1 - adjacent 1s with no zeros still count.
- `n` with all bits set: every distance is 1, returns 1.
- The sentinel never leaks into the answer because the first distance is negative.
