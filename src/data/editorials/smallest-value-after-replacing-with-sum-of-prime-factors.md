Given a positive integer `n` (at most `10^5`), repeatedly replace it with the sum of its prime factors, counting each prime as many times as it divides the number. Return the smallest value the process ever reaches. The sequence always settles, but the trap is assuming it settles on a prime: `4 = 2 * 2` maps to `2 + 2 = 4`, so a composite can be a fixed point, and a loop that only stops when the value becomes prime would spin forever on it.

## The key observation

The sum of prime factors (with multiplicity) never exceeds the number itself for `n >= 2`, and equality happens only for primes and for `4`. So the sequence is non-increasing, and once a value maps to itself it will repeat forever - that fixed point is the smallest value, because nothing later can be smaller.

## Approach

The reference loops until the replacement stops changing the value:

1. Save `t = n`, set the factor sum `s = 0`, start trial divisor `i = 2`.
2. While `i <= n // i`, divide out every copy of `i`, adding `i` to `s` for each copy.
3. If the leftover `n` is greater than 1, it is prime - add it to `s`.
4. If `s == t`, the value is a fixed point: return `t`.
5. Otherwise continue the outer loop with `n = s`.

The inner bound `i <= n // i` is evaluated against the *shrinking* quotient, not the original number, which is the standard factorization speedup: after removing small factors, the remaining cofactor is either 1 or prime and the loop stops early.

```text
while true:
    t = n
    s = 0
    i = 2
    while i <= n // i:
        while n % i == 0:
            n //= i
            s += i
        i += 1
    if n > 1:
        s += n
    if s == t:
        return t
    n = s
```

The inner loops remove every copy of every composite divisor as well, because a composite `i` can no longer divide `n` once all of its prime factors are gone; the factors added to `s` are therefore exactly the primes of `t`, each with its multiplicity. The leftover `n > 1` after the loop is prime and is added once. So `s` is exactly the sum of prime factors of `t`. The outer loop stops exactly at a fixed point, and because the sequence never increases, the first fixed point is the minimum reached. The sequence cannot fall below `2` or cycle without a fixed point: it is non-increasing and bounded, and any decrease eventually reaches one of `4` or a prime.

## Complexity

- **Time:** `O(sqrt(n))` per factorization, with only a handful of iterations since the value shrinks fast.
- **Space:** `O(1)` - a few scalars.

## Edge cases

- A prime `n` is returned unchanged on the first pass.
- `n = 4` returns `4`, not `2` - it is the one composite fixed point.
- `n = 2` returns `2`.
- Powers of two walk down: `8 -> 6 -> 5`, `16 -> 8 -> 6 -> 5`.
- Multiplicity matters: `12 = 2 + 2 + 3 = 7`, then `7` is prime.
- `n = 15` gives `15 -> 8 -> 6 -> 5`.
- The shrinking loop bound is a performance detail; correctness holds even without it, since the leftover is prime.
