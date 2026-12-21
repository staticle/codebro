Given a permutation of `1..n` with `n` up to `10^5`, return its rank among all `n!` permutations in lexicographic order, modulo `10^9 + 7`. Enumerating permutations is obviously out, and so is the natural `O(n^2)` rank computation that, for each position, scans the remaining values to count how many are smaller - that is `10^10` steps. The structure of lexicographic order plus a Fenwick tree removes the scan.

## The key observation

This is the Lehmer code. At position `i`, let `c_i` be the number of *unused* values smaller than `perm[i]`. Every permutation sharing the prefix before `i` is grouped by its next value in increasing order, and each group has `(n - i - 1)!` members. All groups with a smaller next value come first, so position `i` contributes exactly `c_i * (n - i - 1)!` to the rank. The rank is the sum of these contributions - the factoradic representation of the index.

## Approach

Precompute factorials modulo `10^9 + 7` up to `n`. Sweep the permutation with a Fenwick tree over values `1..n` that records which values have already been used. For `perm[i] = x`, the tree's prefix count `query(x)` is the number of used values at most `x`; since `x` itself is not used yet, `x - 1 - query(x)` is the number of unused values below it. Add that count times `(n - i - 1)!`, then mark `x` used.

```text
f[0] = 1
for i in 1 .. n-1: f[i] = f[i-1] * i mod MOD
tree = Fenwick over 1..n, initially empty
ans = 0
for i, x in enumerate(perm):
    cnt = (x - 1) - tree.query(x)
    ans = (ans + cnt * f[n - i - 1]) mod MOD
    tree.update(x, 1)
return ans
```

Every permutation maps to a unique Lehmer sequence with `0 <= c_i <= n - i - 1`, and conversely - the standard bijection with the factoradic number system - so summing the block sizes before `perm` counts exactly the permutations that precede it. The Fenwick invariant is that after `i` updates, `query(x)` is the number of prefix values `<= x`; because all values are distinct and `x` is still unused, this equals the number of used values `< x`, making `cnt` the number of available smaller choices. Modular reduction is safe at every step because addition and multiplication are the only operations.

## Complexity

- **Time:** `O(n log n)` - `n` queries and updates on the Fenwick tree, plus `O(n)` for factorials.
- **Space:** `O(n)` for the tree and the factorial table.

## Edge cases

- `n = 1`: the single permutation has rank `0`.
- Already sorted `[1, 2, ..., n]`: every `c_i = 0`, rank `0`.
- Reverse order: rank `n! - 1 mod`, exercising the modular reduction.
- The last position always has `c_i = 0`, since no value follows.
- `cnt * f[...]` can exceed 32 bits, so the C++ and Java references accumulate in 64-bit integers before taking the modulus.
- The Fenwick tree is sized `n + 1` (1-indexed) because values range up to `n`.
