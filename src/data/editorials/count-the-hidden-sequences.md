`differences[i]` fixes the gap between consecutive elements, and every element of the hidden sequence must lie in `[lower, upper]`. Count the sequences. `n` reaches `10^5` and the differences `10^5` in magnitude, so the prefix sums can reach `10^10` and need 64-bit arithmetic in typed languages. Trying each possible first value and simulating is `O((upper - lower + 1) * n)`; the trap is that the whole sequence is one fixed shape shifted by its first element.

## The key observation

Let `h` be the first element, `p[0] = 0` and `p[i] = p[i-1] + differences[i-1]`. Then `hidden[i] = h + p[i]`. Since `h` is a common shift, the sequence lies in `[lower, upper]` exactly when the smallest value `h + mi` is at least `lower` and the largest `h + mx` is at most `upper`, where `mi` and `mx` are the min and max of the prefix sums. That is `lower - mi <= h <= upper - mx`: a single interval for `h`.

## Approach

One pass computes the running prefix `x` and its running minimum and maximum, all starting at `0` (the first element is `h` itself). The number of valid first elements is the number of integers in the interval, `max(0, (upper - mx) - (lower - mi) + 1)`, which simplifies to `max(0, upper - lower - (mx - mi) + 1)`. Each valid `h` yields exactly one hidden sequence, so that count is the answer. The reference does exactly this - the Java version keeps `x`, `mi` and `mx` as `long` and casts the final result.

```text
x = mi = mx = 0
for d in differences:
    x += d
    mi = min(mi, x)
    mx = max(mx, x)
return max(upper - lower - (mx - mi) + 1, 0)
```

The invariant is that after processing the first `i` differences, `x`, `mi` and `mx` are the value, minimum and maximum of the prefix sums `p[0..i]`. The equivalence above shows a sequence exists for exactly the `h` in `[lower - mi, upper - mx]`, and different `h` give different sequences (their first elements differ), so counting the interval counts the sequences. The interval is empty precisely when the span `mx - mi` exceeds `upper - lower`, which the `max(..., 0)` clamps.

## Complexity

- **Time:** `O(n)` - one pass over the differences.
- **Space:** `O(1)` beyond the input.

## Edge cases

- Span wider than the allowed range: returns `0`.
- All differences zero: every constant sequence works, the answer is `upper - lower + 1`.
- Negative differences: handled, since `mi` and `mx` are tracked symmetrically.
- `lower == upper`: at most one sequence, possible only when all prefix sums are equal.
- Large inputs: prefix sums up to `10^10` overflow 32-bit integers, hence `long` in Java.
