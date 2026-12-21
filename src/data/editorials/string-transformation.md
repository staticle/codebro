We are given equal-length strings `s` and `t` and must count the ways to turn `s` into `t` in exactly `k` operations, modulo `10^9 + 7`. One operation moves a nonempty proper suffix to the front. The length can be `5 * 10^5` and `k` can be `10^15`, so neither the string states nor the number of steps can be enumerated; a DP over `k` is the naive trap. Two compressions make the state tiny: every operation is a rotation, and all rotations other than the original behave identically.

## The key observation

Moving a suffix of length `l` to the front is a right rotation by `l`, and `l` ranges over `1..n-1`. From any rotation, each of the other `n-1` rotations is reached exactly once; the identity shift `l = n` is not allowed, so a state can never stay in place. Label a state by its rotation offset, with offset `0` meaning the original `s`. Every nonzero offset has identical transition behavior, so two counts suffice:

- `dp[t][0]`: ways to be at offset `0` after `t` operations.
- `dp[t][1]`: ways to be at one particular nonzero offset.

Then `dp[t][0] = (n-1) * dp[t-1][1]` and `dp[t][1] = dp[t-1][0] + (n-2) * dp[t-1][1]`: the row vector is multiplied by `[[0, 1], [n-1, n-2]]`. Fast matrix exponentiation computes the `k`-th power in `O(log k)`.

To learn which offsets actually produce `t`, concatenate `s + t + t` and run the Z-algorithm. For `i` in `[n, 2n)`, `z[i] >= n` means `t` rotated at offset `i - n` equals `s`, so that offset is a valid endpoint.

## Approach

- Build `s + t + t` and compute its Z-array.
- Raise `M = [[0, 1], [n-1, n-2]]` to the `k`-th power modulo `10^9 + 7` and take the first row as `dp`.
- For each offset `d` in `[0, n)` with `z[n+d] >= n`, add `dp[0]` when `d == 0`, otherwise `dp[1]`.
- Return the sum modulo `10^9 + 7`.

```text
combined = s + t + t
z = Z(combined)
P = matrix_power([[0, 1], [n - 1, n - 2]], k)
dp0, dp1 = P[0][0], P[0][1]
ans = 0
for d in 0 .. n - 1:
    if z[n + d] >= n:
        ans += dp0 if d == 0 else dp1
return ans mod 1e9+7
```

The invariant is that after `t` operations, `dp0` is the number of ways to be at the original offset and `dp1` is the number of ways to be at each single nonzero offset. It holds at `t = 0` (`dp0 = 1`, `dp1 = 0`) and is preserved because exactly one shift leads from any nonzero state back to zero, while exactly `n-1` shifts lead out of zero and `n-2` lead from one nonzero state to another. Thus the matrix power gives exact-operation counts, and summing over the offsets that match `t` counts each valid final rotation with its correct multiplicity.

## Complexity

- **Time:** `O(n + log k)` - linear Z computation plus `2 x 2` matrix exponentiation.
- **Space:** `O(n)` for the concatenated string and the Z-array.

## Edge cases

- `t` is not a rotation of `s`: no Z match, answer `0`.
- `k = 1` and `s == t`: only nonzero rotations that reproduce `t` count (e.g. `ababab` has 2).
- `n = 2`: the matrix is `[[0, 1], [1, 0]]`, so the state alternates.
- All characters equal: every offset matches and the counts sum to `(n-1)^k`.
- Huge `k`: handled by exponentiation; products need 64-bit intermediates before the modulo.
