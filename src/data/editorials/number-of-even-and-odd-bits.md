The binary representation of `n` is indexed from right to left, so index `0` is the least significant bit. `even` counts set bits at even indices, `odd` those at odd indices, and the answer is `[even, odd]`. With `n <= 1000` there are at most ten bits, so the work is trivial; the traps are converting to a string and scanning from the left (the leftmost character is the highest index, whose parity depends on the string length) or testing each index with a separately built mask.

## Approach

Peel the lowest bit off one at a time. At each step `n & 1` is the bit at the current index, so add it to `ans[i]`, flip `i` between `0` and `1` with `i ^= 1`, and shift `n` right by one. Stop when `n` becomes zero. Because `n` is positive, at least one bit is processed, and the loop runs exactly as long as `n` has bits.

```text
ans = [0, 0]
i = 0
while n != 0:
    ans[i] += n & 1
    i ^= 1
    n >>= 1
return ans
```

After `t` iterations, `n` holds the original value shifted right by `t`, `i` equals `t mod 2`, and `ans` holds the counts for every index below `t`. The loop reads the bit at index `t` from the low end of the shifted value and credits it to the correct parity, so the invariant is preserved. When `n` reaches zero no set bits remain, every index has been counted, and `ans` is exact. Termination is immediate because each shift removes one bit.

## Complexity

- **Time:** `O(log n)` - one iteration per bit, at most ten under the constraints.
- **Space:** `O(1)` - two counters and an index.

## Edge cases

- `n = 1`: one bit at index 0, answer `[1, 0]`.
- `n = 2` (`10`): answer `[0, 1]`.
- `n = 3` (`11`): answer `[1, 1]`.
- Powers of two: a single set bit at index `log2(n)`, so exactly one entry is 1.
- `n = 1000` (`1111101000`): set bits at indices 9, 8, 7, 6, 5 and 3, answer `[2, 4]`.
- Different languages spell the same loop differently (`i ^= 1` in C-like code, `i = 1 - i` in Python), but the parity always follows the bit index, not the iteration order.
