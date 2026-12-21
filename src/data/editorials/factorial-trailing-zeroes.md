Return how many trailing zeros `n!` has, for `n` up to `10^4`. The naive route - compute the factorial, then count zeros - is wasteful and, in fixed-width languages, overflows long before `n` is large. A trailing zero is a factor of 10, and `10 = 2 * 5`, so the answer is the number of times 10 divides `n!`. The follow-up asks for logarithmic time, which the counting argument gives directly.

## The key observation

In `n!` the factors of 2 outnumber the factors of 5: multiples of 2 are far more frequent than multiples of 5, so the 2s never run out. Hence the number of 10s is limited by the 5s:

```text
trailing_zeros(n!) = min(v2(n!), v5(n!)) = v5(n!)
```

Legendre's formula counts the exponent of 5: every multiple of 5 contributes one, every multiple of 25 one more, and so on.

## Approach

Repeatedly divide `n` by 5, adding the quotient each time. The first quotient counts multiples of 5, the second counts multiples of 25 (which were already counted once), and so on.

```text
ans = 0
while n > 0:
    n = n // 5
    ans += n
return ans
```

For `n = 25`: `5 + 1 = 6`, matching `25! = 15511210043330985984000000`.

The loop computes exactly $\sum_{j \ge 1} \lfloor n / 5^j \rfloor$: after `j` iterations the variable holds `floor(n / 5^j)` by induction, and each value is added once. That sum is `v5(n!)`, and since `v5 <= v2`, it is also the number of trailing zeros.

## Complexity

- **Time:** `O(log5 n)` - the value shrinks by a factor of 5 per iteration.
- **Space:** `O(1)`.

## Edge cases

- `n = 0` or `n < 5`: no factor of 5, answer 0.
- `n = 5`: 1.
- `n = 25`: 6 - the extra 5 from 25 is the classic off-by-one.
- `n = 10^4`: 2000 + 400 + 80 + 16 + 3 = 2499.
