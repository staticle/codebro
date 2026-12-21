Each query asks for the number of arrays of length `n` of positive integers whose product is exactly `k`, modulo `10^9 + 7`. With `n, k <= 10^4` and up to `10^4` queries, per-query DP over products or enumeration of arrays is hopeless; what matters is that a product factorizes over primes, and each prime can be counted independently.

## The key observation

Write `k = p_1^{e_1} * ... * p_r^{e_r}`. In a valid array every position is built from those same primes, and for a single prime `p` the exponents `a_1, ..., a_n` across the positions must be nonnegative and sum to `e`. By stars and bars there are `C(e + n - 1, n - 1)` such tuples. Choices for different primes are independent - once all exponents are fixed the array is determined - so the answer is the product of these binomials over the primes of `k`. For `k = 1` the product is empty and the answer is 1.

## Approach

The reference precomputes everything that repeats across queries:

- Factorials `F[i]` and inverse factorials `G[i]` for `i < N = 10020`, with `G[i] = F[i]^(MOD-2)` by modular exponentiation (Fermat's little theorem).
- For every `i` up to `10^4`, the list `P[i]` of exponents in its prime factorization, found by trial division up to `sqrt(i)`; a leftover factor greater than 1 contributes exponent 1.

A query `[n, k]` then costs one pass over `P[k]`: multiply `C(e + n - 1, n - 1) = F[e+n-1] * G[n-1] * G[e]` for each exponent `e`. The table bound is `10020` because an exponent of `k <= 10^4` is at most 13 and `n - 1 <= 9999`, so the largest binomial argument is `10012`.

```text
MOD = 10^9 + 7
F[0] = G[0] = 1
for i = 1 .. N-1:
    F[i] = F[i-1] * i mod MOD
    G[i] = F[i]^(MOD-2) mod MOD
    x = i
    for j = 2 while j <= x / j:
        if x % j == 0:
            count = 0
            while x % j == 0: count++, x /= j
            P[i].append(count)
    if x > 1: P[i].append(1)

comb(n, r) = F[n] * G[r] * G[n-r] mod MOD

for each [n, k] in queries:
    t = 1
    for e in P[k]:
        t = t * comb(e + n - 1, n - 1) mod MOD
    answer.append(t)
```

There is a bijection between valid arrays and the tuple of exponent compositions, one per prime divisor of `k`: a position's value is the product of its exponents, and the total product is `k` exactly when each prime's exponents sum to `e`. Since `N < MOD`, every factorial is invertible and the binomial formula gives the exact value modulo `MOD`.

## Complexity

- **Time:** `O(N sqrt N)` preprocessing for the factorizations and inverse factorials; each query is `O(w(k)) <= O(log k)` for the distinct primes of `k`, so `O(N sqrt N + Q log K)` overall.
- **Space:** `O(N log N)` for the exponent lists (total exponents) plus `O(N)` for the two factorial tables.

## Edge cases

- `k = 1`: `P[1]` is empty, so the answer is 1 - the single array `[1, ..., 1]`.
- `n = 1`: every binomial is `C(e, 0) = 1`, so the answer is 1 (the array `[k]`).
- `k` prime: one exponent equal to 1, giving `C(n, n-1) = n`.
- Large `n` with large `k`: `e + n - 1` reaches 10012, still inside the table.
- Every multiplication must be reduced modulo `MOD`; the inverse factorial relies on `MOD` being prime.
