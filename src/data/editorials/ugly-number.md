Decide whether `n` is positive and has no prime factors outside 2, 3 and 5. The bound spans the whole 32-bit signed range, including zero and negatives. The naive trap is treating divisibility alone as the criterion - `while (n % 2 == 0) n /= 2` loops forever at `n = 0` - and forgetting that 1 counts as ugly: the empty product has no forbidden factor.

## Approach

1. If `n < 1`, return `false` - zero and negatives are never ugly.
2. Divide out every factor 2, then 3, then 5.
3. Return whether what remains is 1.

```text
if n < 1: return false
for f in [2, 3, 5]:
    while n % f == 0:
        n = n / f
return n == 1
```

Dividing out factors never adds a prime factor, so the remainder carries exactly the prime factors of the original that are not in $\{2, 3, 5\}$. If it is 1, all prime factors were 2, 3 or 5 and `n` is ugly. If it exceeds 1, it has some prime factor `p` (possibly itself), `p` is outside the set, and `n` is not ugly. For `n = 1` the loops do nothing and the answer is true, matching the empty-product convention. For `n < 1` the guard rejects before the loops can divide by zero or spin.

## Complexity

- **Time:** `O(log n)` - every division removes at least one prime factor.
- **Space:** `O(1)`.

## Edge cases

- `n = 0`: false; the guard is also what prevents an infinite loop.
- Negative `n`: false, even when `|n|` is a power of 2.
- `n = 1`: true.
- `n = 14`: false, since 7 survives.
- `n = 2^31 - 1` (prime): false after a handful of divisions.
- `n = 2^30`: true, reduced to 1.
