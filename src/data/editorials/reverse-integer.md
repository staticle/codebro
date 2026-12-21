The reversal itself is mechanical: peel digits off the right and push them onto the left. The real problem is the **overflow check**. The statement forbids assuming a 64-bit integer, so you cannot reverse into a wider type and clamp afterwards - the overflow must be detected *before* the multiplication that would produce it.

`result * 10 + digit` is the dangerous expression. If `result` is already larger than `INT_MAX / 10`, multiplying by ten overflows. If it equals `INT_MAX / 10`, the multiplication is safe but `+ digit` may still overflow when `digit > 7` (because `INT_MAX` ends in 7).

Rewrite the test so it never overflows:

```text
if result > (INT_MAX - digit) / 10: overflow
```

All values in that expression are small and non-negative, and integer division floors, so the check is conservative but exact for non-negative `result`.

## Approach

1. Record the sign and work on the magnitude.
2. Repeatedly take `digit = x % 10`, test for overflow, then `result = result * 10 + digit` and `x /= 10`.
3. Reapply the sign.

The one fixed-width trap is `abs(INT_MIN)`: `-(-2^31)` is not representable in 32 bits. `INT_MIN`'s reversal (`-8463847412`) overflows anyway, so returning `0` for it is both correct and safe.

```text
if x == INT_MIN: return 0          // magnitude is not representable
sign = -1 if x < 0 else 1
x = abs(x)
result = 0
while x > 0:
    digit = x % 10
    if result > (INT_MAX - digit) / 10:
        return 0
    result = result * 10 + digit
    x = x / 10
return sign * result
```

## Why the check is correct

For non-negative `result` and `digit`:

- If `result <= (INT_MAX - digit) / 10`, then `result * 10 <= INT_MAX - digit` (floor division), so `result * 10 + digit <= INT_MAX`.
- If `result > (INT_MAX - digit) / 10`, then `result * 10 + digit > INT_MAX`.

So the check accepts exactly the values that fit. Trailing zeros need no special case: `120` becomes `21` naturally, and `0` stays `0`.

## Complexity

- **Time:** `O(log10 |x|)` - at most 10 digits for a 32-bit input.
- **Space:** `O(1)`.

## Edge cases

- `x = 0`: the loop is skipped and `0` is returned.
- `x = -123`: the sign is applied at the end, giving `-321`.
- Values whose reverse overflows, such as `1534236469` (reverses to `9646324351`): the check fires mid-loop and returns `0`.
- `x = INT_MIN`: guarded explicitly before the absolute value.
