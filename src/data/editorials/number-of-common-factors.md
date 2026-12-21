Given two positive integers up to 1000, count the integers that divide both. The direct definition suggests testing every candidate against both numbers, but there is a cleaner object: the greatest common divisor. Every common factor divides the gcd, and every divisor of the gcd is a common factor. The constraints are tiny, so even a linear scan is instant - the point is getting the right characterization.

## The key observation

`x` divides both `a` and `b` iff `x` divides `gcd(a, b)`. One direction is immediate from the definition of gcd as a common divisor; the other follows because any common divisor divides the greatest one. So the answer is simply the number of divisors of `g = gcd(a, b)`.

## Approach

Compute `g` with Euclid's algorithm, then count `x` in `1..g` with `g % x == 0`.

```text
g = gcd(a, b)
ans = 0
for x = 1 to g:
    if g % x == 0:
        ans += 1
return ans
```

The loop visits every candidate in `1..g` and counts exactly those dividing `g`, so it returns the divisor count of `g`. By the observation, that is exactly the number of integers dividing both `a` and `b`. No candidate above `g` can divide `g`, so the scan range loses nothing. A divisor-pair scan up to $\sqrt{g}$ would also work, but with $g \le 1000$ the linear scan is simpler.

## Complexity

- **Time:** $O(\min(a, b))$ - Euclid is logarithmic and the divisor scan runs to $g$.
- **Space:** $O(1)$ - two scalars.

## Edge cases

- `a = b`: `g = a`, and the answer is the divisor count of `a`.
- Coprime inputs: `g = 1`, answer 1.
- `a = 1`: `g = 1`, answer 1.
- One divides the other, e.g. `12, 6`: `g = 6`, divisors 1, 2, 3, 6 - answer 4.
- `25, 30`: `g = 5` - answer 2.
- `1000, 1000`: `g = 1000` has 16 divisors.
