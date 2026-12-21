Count sequences of `k` positive integers summing to `n` whose product is even, modulo `10^9 + 7`, with `n` up to `5 * 10^5`. The naive trap is dynamic programming over position and partial sum while tracking parity - `O(n * k)` states is around `2.5 * 10^11`, far too much. The product constraint is global but simple to characterize: a product is odd exactly when *every* factor is odd, which turns the problem into two closed-form composition counts.

## The key observation

The number of ordered sequences (compositions) of `k` positive integers summing to `n` is the stars-and-bars count `C(n - 1, k - 1)`. The sequences to exclude are those with all parts odd; writing each odd part as `2b_i + 1` turns their sum condition into `sum(b_i) = (n - k) / 2` over non-negative integers, giving `C((n - k) / 2 + k - 1, k - 1) = C((n + k) / 2 - 1, k - 1)`. That substitution requires `(n - k)` to be even, i.e. `n + k` even - and indeed the sum of `k` odd numbers is congruent to `k` modulo `2`, so all-odd sequences exist precisely when `n + k` is even and never otherwise.

## Approach

1. Precompute factorials `f[i] = i! mod MOD` and modular inverses `g[i] = f[i]^(MOD - 2) mod MOD` up to `5 * 10^5`.
2. `comb(a, b) = f[a] * g[b] * g[a - b] mod MOD`.
3. Start with `ans = comb(n - 1, k - 1)`.
4. If `(n + k)` is even, subtract `comb((n + k) / 2 - 1, k - 1)`; reduce modulo `MOD`, adding `MOD` first to keep the result non-negative.

```text
precompute f[i] = i! mod MOD and g[i] = modular inverse of f[i]
comb(a, b) = f[a] * g[b] * g[a - b] mod MOD
ans = comb(n - 1, k - 1)
if (n + k) % 2 == 0:
    ans = (ans - comb((n + k) / 2 - 1, k - 1)) mod MOD
return ans
```

The correctness chain: every counted sequence is a composition of `n` into `k` positive parts, bijectively placed `k - 1` bars among `n - 1` gaps; the subtracted term enumerates exactly the compositions whose parts are all odd via the `2b_i + 1` bijection, and the parity gate matches the necessary congruence `n ≡ k (mod 2)`. With `k <= n` the constraint `(n + k) / 2 - 1 >= k - 1` holds, so both binomials are well-formed.

## Complexity

- **Time:** `O(n log MOD)` for the per-index modular exponentiations in the reference (an inverse-factorial recurrence would make this `O(n)`).
- **Space:** `O(n)` for the tables.

## Edge cases

- `k = n`: the only composition is all ones, odd product, answer `0` - e.g. `n = 5, k = 5` gives `C(4, 4) - C(4, 4) = 0`.
- `k = 1`: the sequence is `[n]`; even iff `n` is even, and the parity gate produces exactly `1` or `0`.
- `n = 1, k = 1`: `C(0, 0) - C(0, 0) = 0`, since `[1]` has odd product.
- Modular subtraction can go negative: add `MOD` before taking the remainder, as the TypeScript reference does.