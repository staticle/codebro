Evaluate a continued fraction with non-negative integer coefficients and return the reduced fraction `[n, m]`. There are at most 10 coefficients, the last one is nonzero, and the answer fits in a 32-bit int. The naive traps are floating point, whose rounding breaks exactness, and folding left to right as `a0 + 1/(...)` without tracking a numerator/denominator pair and reducing.

## The key observation

The value nests from the tail. If the suffix `[a_{i+1}, ..., a_k]` equals `p/q`, then the suffix starting at `i` is `a_i + 1/(p/q) = (a_i p + q) / p`. Both parts are integers, so the whole computation is exact integer arithmetic - no floating point at all.

## Approach

- Recursively evaluate from index `i`.
- Base case: the last coefficient `c` is `c/1`, so return `[c, 1]`.
- Otherwise get `[p, q]` from `i+1`, form `[cont[i] * p + q, p]`, divide both by their gcd, and return.
- Reducing with the gcd keeps each pair coprime and the numbers small.

```text
fraction(i):
    if i == len(cont) - 1:
        return [cont[i], 1]
    p, q = fraction(i + 1)
    n, m = cont[i] * p + q, p
    g = gcd(n, m)
    return [n // g, m // g]

return fraction(0)
```

By induction on the distance from the tail: the base case is the exact value of the last coefficient. If `fraction(i+1)` is the exact reduced value `p/q` of the suffix, then the suffix from `i` is `a_i + q/p = (a_i p + q)/p`, and dividing by the gcd preserves the value while making the numerator and denominator coprime. The denominator `p` is never zero - the last coefficient is nonzero, and each step's new denominator is the previous numerator, which is positive. The final pair is therefore reduced and correct.

## Complexity

- **Time:** `O(L)` coefficient steps, each with a gcd on integers kept small by the reduction; `L = len(cont) <= 10`.
- **Space:** `O(L)` recursion depth.

## Edge cases

- A single coefficient `[c]`: `[c, 1]`.
- Zero leading coefficient, e.g. `[0, 0, 3]`: value `3`, returned as `[3, 1]`.
- Zero coefficients in the middle: legal; they invert the running fraction.
- Integer results always come back with denominator `1`.
- `[3, 2, 0, 2]`: `13/4`, not `26/8` - the reduction removes the common factor.
