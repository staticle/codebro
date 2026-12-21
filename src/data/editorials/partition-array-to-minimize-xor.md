We must cut `nums` into exactly `k` non-empty contiguous subarrays and minimize the maximum XOR among the pieces, with `n` and `k` up to 250. Enumerating all `C(n - 1, k - 1)` cut sets is hopeless, and the usual binary-search-on-the-answer-plus-greedy-feasibility check does not apply: XOR is not monotone in segment length, so there is no exchange argument saying a shorter first piece is safe. The reference solves it with interval-partition dynamic programming over prefix XORs.

## The key observation

The XOR of the piece `(h, i]` is `g[i] ^ g[h]` where `g` is the prefix XOR array, so any candidate partition's cost is a max over terms that depend only on consecutive cut points. "Minimize the maximum piece value over exactly `k` pieces" is a chain of such terms, which DP over (position, pieces used) optimizes directly.

## Approach

Build `g[i] = g[i - 1] ^ nums[i - 1]`. Let `f[i][j]` be the minimum achievable maximum XOR when the first `i` elements are split into `j` pieces, seeded with `f[0][0] = 0` and everything else infinite. For each `i`, each `j` up to `min(i, k)`, and each last cut `h` from `j - 1` to `i - 1`, relax `f[i][j]` with `max(f[h][j - 1], g[i] ^ g[h])`. The answer is `f[n][k]`.

```text
g[0] = 0
g[i] = g[i - 1] xor nums[i - 1]
f[i][j] = +inf for all (i, j); f[0][0] = 0
for i in 1..n:
    for j in 1..min(i, k):
        for h in j - 1..i - 1:
            f[i][j] = min(f[i][j], max(f[h][j - 1], g[i] ^ g[h]))
return f[n][k]
```

Correctness is induction on `i`: every partition of the first `i` elements into `j` pieces has a last piece `(h, i]` whose XOR is `g[i] ^ g[h]` by the prefix identity, and the rest is a partition of the first `h` elements into `j - 1` pieces, optimally summarized by `f[h][j - 1]`. The outer max combines the two costs of the last piece and the inner min ranges over all possible last cuts, so `f[i][j]` equals the optimum over all chains of cut points `0 = h_0 < h_1 < ... < h_j = i`. The bound `h >= j - 1` guarantees each of the earlier pieces is non-empty.

## Complexity

- **Time:** `O(n^2 * k)`, about `1.5 * 10^7` operations at `n = k = 250`.
- **Space:** `O(n * k)` for the table plus `O(n)` for prefix XORs.

## Edge cases

- `k = n`: every piece is a single element, so the answer is the maximum element.
- `k = 1`: one piece, the XOR of the whole array.
- Pieces with XOR 0 are allowed and drive the answer to 0 when reachable, as in the third example.
- The `min(i, k)` bound skips states with more pieces than elements.
- Unreachable states stay infinite, but `k <= n` guarantees `f[n][k]` is finite.
- Values up to `10^9` keep XORs inside 32-bit range; no overflow in the max/min comparisons.