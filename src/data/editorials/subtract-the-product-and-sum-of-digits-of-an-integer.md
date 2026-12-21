Given `n`, take its decimal digits, multiply them together, add them together, and return `product - sum`. Since `1 <= n <= 10^5`, there are at most six digits, so a single pass over the digits is already optimal - there is nothing to speed up. The traps are small: the product accumulator must start at `1` (starting at `0` collapses every result to `0`), the sum at `0`, and the division must be integer division so the loop peels exactly one digit per iteration. `n >= 1` also guarantees the loop body runs at least once, so no empty-input special case is needed.

## Approach

1. Initialize `prod = 1` and `sum = 0`.
2. While `n` is positive, peel the last digit with `v = n % 10`.
3. Multiply `prod` by `v`, add `v` to `sum`, and shrink `n` with `n = n / 10` using integer division.
4. When `n` reaches `0`, every digit has been consumed; return `prod - sum`.

```text
prod = 1
sum = 0
while n > 0:
    v = n % 10
    prod = prod * v
    sum = sum + v
    n = n / 10        // integer division
return prod - sum
```

Both accumulators maintain a simple invariant after each iteration: `prod` is the product and `sum` is the sum of exactly the digits removed from `n` so far. Initially the removed set is empty, and the empty product is `1` while the empty sum is `0`, so the invariant holds before the loop. Each iteration removes one more digit and updates both accumulators by exactly that digit, preserving the invariant. When the loop ends, `n` is `0`, meaning no digits remain, so the removed set is all of the original digits and `prod - sum` is precisely the requested difference.

## Complexity

- **Time:** `O(d)`, where `d` is the number of decimal digits, so `O(log n)` - one constant-time step per digit.
- **Space:** `O(1)` - two accumulators and the loop variable.

## Edge cases

- Single-digit `n`: the product and sum both equal the digit, so the result is `0`.
- Any digit equal to `0`: the product becomes `0`, and the answer is the negative of the digit sum.
- `n = 100000` (the constraint maximum): digits `1,0,0,0,0,0` give product `0`, sum `1`, answer `-1`.
- `n = 234`: `24 - 9 = 15`.
- `n = 4421`: `32 - 11 = 21`.
- The product stays small: at most six digits each at most `9`, so even `999999` would only reach `531441`, far inside a 32-bit integer.
- No leading-zero concern: `n >= 1`, and zeros only appear in the middle or at the end, where they are handled like any other digit.
