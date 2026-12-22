Fibonacci starts `0, 1, 1, 2, 3, 5, 8, ...`, and we must decide whether `n` (up to $10^9$) is the sum of three consecutive terms. The trap is enumerating triples and comparing sums - correct but hiding the structure; the reference reduces the question to a single set membership.

## The key observation

Three consecutive terms collapse: `F(m) + F(m+1) = F(m+2)`, so `F(m) + F(m+1) + F(m+2) = 2 * F(m+2)`. Every such sum is even, and half of it is a Fibonacci number. Conversely, for any Fibonacci number `F(t)` with `t >= 2`, the triple `F(t-2) + F(t-1) + F(t)` sums to `2 * F(t)`. So `n` is representable exactly when `n` is even and `n / 2` is Fibonacci.

## Approach

Precompute a set of Fibonacci numbers up to slightly above $10^9$ (since `n / 2 <= 5 * 10^8`, this is comfortably enough), then answer each query with `n % 2 == 0 and n // 2 in set`. The reference starts `a = 0, b = 1` and inserts each newly generated `b`, so the set holds `1, 2, 3, 5, 8, ...`.

```text
f = set()
a, b = 0, 1
while b < 10^9 + 1:
    a, b = b, a + b
    f.add(b)

threeFibonacciSum(n):
    return n % 2 == 0 and n // 2 in f
```

Correctness is the equivalence above: if `n` is a triple sum then `n = 2 * F(m+2)` is even with half in the set; if `n` is even and `n / 2 = F(t)` is in the set, then `n = 2 * F(t) = F(t-2) + F(t-1) + F(t)` - for `t = 1` rename it to `t = 2`, since `F(1) = F(2) = 1`. The set was built far enough that every reachable `n / 2` is covered.

## Complexity

- **Time:** $O(\log n)$ precomputation (about 45 terms), $O(1)$ per query.
- **Space:** $O(\log n)$ for the set.

## Edge cases

- Odd `n`: immediately false - the sum is always `2 * F(t)`.
- `n = 2`: true, since `0 + 1 + 1 = 2` and 1 is Fibonacci.
- `n = 8`: false - 4 is not Fibonacci, and no triple sums to 8.
- `n = 16`: true - `3 + 5 + 8 = 16`.
- Large `n`: the precomputed range covers every possible `n / 2` for `n <= 10^9`.
