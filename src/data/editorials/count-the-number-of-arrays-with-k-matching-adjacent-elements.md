Count arrays of length `n` with values in `[1, m]` having exactly `k` positions `i` with `arr[i-1] == arr[i]`, modulo `10^9 + 7`. Both `n` and `m` reach `10^5`, so a DP over positions and equal-pair counts is `O(nk)` - too slow - and evaluating counts without modular arithmetic overflows. The naive trap is to use a `m * (m-1)^(n-1)` style formula without accounting for which adjacencies are equal.

## The key observation

Look at the maximal blocks of equal values. A block of length `l` contributes `l - 1` equal adjacencies, so with `b` blocks the total is `n - b`; exactly `k` equal adjacencies means exactly `b = n - k` blocks. Choosing block boundaries is the same as choosing which `k` of the `n - 1` gaps between consecutive positions are equal: `C(n - 1, k)` ways. Then assign values block by block: `m` choices for the first block and `m - 1` for each following one, since only consecutive blocks must differ, giving `m * (m - 1)^(n - k - 1)` ways.

## Approach

Precompute factorials and inverse factorials modulo `p = 10^9 + 7` up to `n`, evaluate the binomial, then multiply by `m` and by `(m-1)^(n-k-1)` using fast modular exponentiation.

```text
p = 10^9 + 7
fact[0] = 1
for i in 1..N: fact[i] = fact[i-1] * i % p
invfact[i] = fact[i]^(p-2) % p        # or invfact[N] then downward
pow(base, e):
    res = 1
    while e > 0:
        if e odd: res = res * base % p
        base = base * base % p
        e //= 2
    return res
comb(a, b) = fact[a] * invfact[b] % p * invfact[a-b] % p
answer = comb(n-1, k) * m % p * pow(m-1, n-k-1) % p
```

An array with exactly `k` equal adjacencies has `n - k` maximal blocks, and its set of equal gaps is uniquely determined by the array, so it is counted once by its gap choice. Conversely, for any chosen set of `k` gaps and any block values where consecutive blocks differ, every chosen gap is equal (its two positions lie in one block) and every other gap is unequal (they lie in different blocks). Value assignments are independent from block to block, giving `m * (m - 1)^(b - 1)` choices. Multiplying the independent choices gives the count, with all arithmetic modulo `p`.

## Complexity

- **Time:** `O(N log p)` preprocessing in the reference, which inverts each factorial by exponentiation, plus `O(log n)` per query; `N = 10^5 + 10`.
- **Space:** `O(N)` for the factorial tables.

## Edge cases

- `k = n - 1`: all elements equal, answer `m`.
- `m = 1` and `k < n - 1`: `(m-1)^positive = 0`, answer `0`.
- `m = 1` and `k = n - 1`: answer `1`.
- `n = 1`: `k` must be `0`, answer `m`.
- `k = 0`: all consecutive blocks differ, `m * (m-1)^(n-1)`.
- The exponent `n - k - 1` is non-negative because `k <= n - 1`; `pow` returns `1` for exponent `0`, including `0^0`.
