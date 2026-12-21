We sum `nums[i]` only for indices `i` whose binary representation contains exactly `k` ones. The array is small (`n <= 1000`) and `k <= 10`, so almost anything passes, but the naive traps are still worth naming: converting every index to a binary string and counting characters, or enumerating all `2^k` combinations of bit positions and checking them against `n`. A direct loop with a population count is simpler and exact.

## The key observation

The condition is about the index, not the value stored at it: `i` qualifies when `popcount(i) == k`, where `popcount` counts the 1 bits in the binary form of `i`. Modern languages expose this as a single operation - `int.bit_count()` in Python, `__builtin_popcount` in C/C++, `Integer.bitCount` in Java, and so on - so each index can be tested in constant time without building any strings.

## Approach

- Iterate `i` from `0` to `n - 1`.
- Compute `popcount(i)`.
- If it equals `k`, add `nums[i]` to the answer.
- Return the accumulated sum.

```text
ans = 0
for i in 0 .. n - 1:
    if popcount(i) == k:
        ans += nums[i]
return ans
```

`popcount(i)` is by definition the number of set bits of `i`. The loop visits every index exactly once and adds its value exactly when that count is `k`, so the result is the sum over precisely the required indices. No value is added twice and no qualifying index is skipped; indices that do not qualify contribute nothing.

## Complexity

- **Time:** `O(n log n)` bit operations - each `popcount` inspects the `O(log n)` bits of an index (or `O(n)` with a hardware instruction).
- **Space:** `O(1)` extra.

## Edge cases

- `k = 0`: only index 0 has zero set bits, so the answer is `nums[0]` (the array is non-empty).
- `k` larger than the bit length of `n - 1`: no index qualifies, answer `0`.
- `n = 1`: the only index is 0, so the answer is `nums[0]` when `k = 0`, else `0`.
- `k = 1`: the qualifying indices are the powers of two within range: 1, 2, 4, 8, ...
- All values are positive, so there is no cancellation and the sum is the plain total; no overflow concerns at these limits.
