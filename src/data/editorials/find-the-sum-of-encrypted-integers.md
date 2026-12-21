`encrypt(x)` replaces every digit of `x` with the largest digit in `x`, so the result is that largest digit repeated as many times as `x` has digits. With at most 50 numbers and `nums[i] <= 1000`, the input is tiny; the only trap is clumsy string handling - converting to text, remapping digits, converting back - or trying to build the encrypted number left to right before knowing the maximum. The reference makes one pass over the decimal digits and builds the answer arithmetically.

## Approach

Process each `x` from the right with `divmod(x, 10)`. Two accumulators are enough:

- `mx`, the largest digit seen so far;
- `p`, a repunit that starts at `0` and updates as `p = p * 10 + 1` for every digit processed.

After `d` digits, `p` is `11...1` with `d` ones, so `mx * p` is the `d`-digit number whose every digit is `mx` - exactly `encrypt(x)`. Sum the results.

```text
encrypt(x):
    mx = 0
    p = 0
    while x > 0:
        x, v = divmod(x, 10)
        mx = max(mx, v)
        p = p * 10 + 1
    return mx * p

return sum(encrypt(x) for x in nums)
```

Why correct: `mx * p = mx * (10^(d-1) + ... + 10 + 1)` places `mx` in all `d` positions, and every digit was examined exactly once, so `mx` is the maximum. Each `encrypt` is independent and the final sum is exact.

## Complexity

- **Time:** `O(n log10 M)` with `M = max(nums)` - at most four digit steps per element.
- **Space:** `O(1)` beyond the input.

## Edge cases

- Single-digit numbers: `p = 1`, so the value is unchanged.
- `1000`: maximum digit 1 over four digits, giving `1111`.
- All digits equal, e.g. `777`: unchanged.
- `10`: becomes `11`.
- Zero digits still extend the repunit, so `101` becomes `111`, not `11`.
