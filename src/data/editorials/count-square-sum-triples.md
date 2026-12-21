Count ordered triples `(a, b, c)` with `1 <= a, b, c <= n` and `a^2 + b^2 = c^2`. With `n <= 250` the constraint is tiny, so the trap is not performance but precision and ordering: a triple loop over all three values is wasteful, and testing the square root with floating point alone can misclassify a near-square. The reference fixes this by iterating over the two legs and checking the hypotenuse exactly.

## Approach

For every ordered pair of legs `(a, b)` with `1 <= a, b < n`, compute `x = a*a + b*b`, take `c = isqrt(x)`, and count when `c <= n` and `c*c == x`.

```text
answer = 0
for a in 1..n-1:
    for b in 1..n-1:
        x = a*a + b*b
        c = integer square root of x
        if c <= n and c*c == x:
            answer += 1
return answer
```

The loop bound `a, b < n` loses nothing: if `a = n` then `a^2 + b^2 > n^2`, so any integer hypotenuse would exceed `n`. Ordered pairs are deliberate - `(3,4,5)` and `(4,3,5)` are distinct triples, and both are counted because `a` and `b` are independent loops. The `c*c == x` check makes the square test exact: `isqrt` (or a floored `sqrt`) can only be wrong by rounding, and comparing squares rejects any non-square regardless of rounding. Double precision is exact here for integers up to `2 * 250^2 = 125000`, but the exact check means the answer does not depend on that.

Each valid triple `(a, b, c)` corresponds to exactly one pair `(a, b)` - `c` is determined by the legs - so the counted pairs are in bijection with the triples, and the count is exact. The enumeration is `O(n^2)`, about 62 000 iterations.

## Complexity

- **Time:** `O(n^2)` - two loops over at most 250 values each.
- **Space:** `O(1)`.

## Edge cases

- `n < 5`: no triple exists (the smallest is 3-4-5), returns 0.
- `n = 5`: returns 2, both orderings of `(3,4,5)`.
- `c == n` boundary: accepted, since the constraint is `c <= n`.
- `a == b`: never counted, because `a^2 + a^2 = 2a^2` is not a perfect square for `a > 0`.
- Arithmetic: `x` stays far below 32-bit overflow at this constraint.
