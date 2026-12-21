We need sequences of length `m` of indices into `nums` such that the number `2^seq[0] + ... + 2^seq[m-1]` has exactly `k` set bits, summed over the products of the chosen values, modulo `10^9 + 7`. Here `m, k <= 30` and `nums` has at most 50 entries; enumerating the `n^m` sequences is hopeless.

## The key observation

Only how many times each index is used matters. If index `i` is used `c_i` times, the sum is `sum c_i * 2^i`, and its set bits come from adding the counts in binary with carries, starting at bit 0. The number of sequences realizing a count vector is the multinomial `m! / prod(c_i!)`, which can be built incrementally as `prod C(remaining, c_i)`, and the array product is `prod nums[i]^c_i`. So a digit-DP over bit positions - which are exactly the index positions of `nums` - with the carry as state solves it.

## Approach

`dfs(i, j, k, carry)`: `i` is the current index into `nums` (and bit position), `j` picks remaining, `k` set bits still allowed, `carry` the value carried into bit `i`. Choose `t` uses of index `i` (0 to `j`). Then `nt = t + carry`: bit `i` of the total is `nt & 1`, charging `nt & 1` against `k`, and the next carry is `nt >> 1`. Multiply by `C(j, t)` for placements and `nums[i]^t` for the product. When all indices are processed, the leftover carry has no value bits left; count its set bits and succeed only if they consume exactly the remaining `k` and no picks remain.

```text
dfs(i, j, k, carry):
    if k < 0 or (i == len(nums) and j > 0): return 0
    if i == len(nums):
        return 1 if popcount(carry) == k else 0
    res = 0
    for t in 0..j:
        nt = t + carry
        res += C(j, t) * nums[i]^t * dfs(i+1, j-t, k - (nt & 1), nt >> 1)
    return res % mod
```

Invariant: `dfs(i, j, k, carry)` counts the weighted ways to distribute `j` remaining picks among indices `i..n-1` so that the bits below `i` are already settled, `carry` enters bit `i`, and the final total has `k` further set bits. The `C(j, t)` factor counts the interleavings of the `t` copies of index `i` among the `j` open slots, so every sequence is counted exactly once. Memoizing the four state components keeps the table small.

## Complexity

- **Time:** `O(n * m^3 * k)` - `O(n * m * k * m)` states (the carry is bounded by `m`) with `O(m)` transitions each.
- **Space:** `O(n * m^2 * k)` for the memo table.

## Edge cases

- `k = 1, m = 1`: every single index qualifies, so the answer is the sum of `nums`.
- `k > m`: impossible, since a sum of `m` powers of two has at most `m` set bits; the DP returns 0 anyway.
- Values up to `10^8`: reduce powers with modular exponentiation.
- Repeated values in `nums` are distinct indices and must be counted separately.
- `carry` can exceed 1: many picks may land on the same bit.
