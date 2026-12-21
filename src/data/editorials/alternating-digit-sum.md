Sum the decimal digits of `n` with alternating signs, the most significant digit positive. With `n <= 10^9` there are at most ten digits, so any linear method is fast; the trap is sign parity - a digit's sign depends on its distance from the front, which is awkward when digits are peeled from the back.

## Approach

The clearest version walks the digits from the most significant side: convert `n` to its decimal string, keep `sign = 1`, and for each character add `sign * digit`, then flip the sign. Arithmetic-only variants peel from the least significant digit with the same alternation and correct at the end: after all digits are consumed `sign = (-1)^(number of digits)`, while the true leading sign is `+1`, so the accumulated value - computed as if the units digit were positive - must be multiplied by `-sign`. The Rust reference does exactly that: `ans * -sign`.

```text
ans = 0; sign = 1
for c in digits of n from most significant to least:
    ans += sign * int(c)
    sign = -sign
return ans
```

The `i`-th digit from the left is multiplied by `(-1)^i`, which is exactly the rule: the first (most significant) digit is positive and every next digit has the opposite sign of its neighbor. Each digit is visited once, so the sum is complete. In the peeling variant the units digit is visited first with sign `+`, so a digit at distance `d` from the back receives `(-1)^d`; its distance from the front is `L - 1 - d` for `L` digits, so the desired sign is `(-1)^(L-1-d) = (-1)^(L-1) * (-1)^d`. Multiplying the whole accumulated sum by `(-1)^(L-1) = -(-1)^L = -sign_final` converts every term at once.

## Complexity

- **Time:** `O(d)` - one step per digit, `d <= 10`.
- **Space:** `O(d)` for the string version, `O(1)` when peeling arithmetically.

## Edge cases

- Single digit: returns the digit, since the only sign is positive.
- Even digit count, e.g. `12`: `+1 - 2 = -1`; the result can be negative.
- Odd digit count, e.g. `21`: `2 - 1 = 1`.
- Trailing zeros, e.g. `10`: `+1 - 0 = 1`; peeling sees the zero first but the sign correction still works.
- `n = 10^9`: ten digits, a leading `1` followed by nine zeros, returns `1`.
- `886996`: the signed digits cancel to `0`.
