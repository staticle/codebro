Return the integer obtained by deleting every zero from the decimal representation of `n`, where `n <= 10^15`. This is Easy, and the obvious trap is overengineering it - building strings, filtering characters, and reparsing - when the number has at most 16 digits and plain digit arithmetic does the job in a few lines. A subtler trap is reversing the digits while extracting them from the right and forgetting to put the surviving digits back in their original order.

## Approach

Process the digits from least significant to most significant, exactly as the reference solution does. Keep `k`, the next power of ten for the result, and `ans`. For each digit `x = n % 10`: if `x` is nonzero, place it at the current power - `ans = k * x + ans` - and advance `k *= 10`; zero digits are simply skipped and `k` does not advance. Then strip the digit with `n //= 10`.

```text
k = 1
ans = 0
while n > 0:
    x = n % 10
    if x != 0:
        ans = k * x + ans
        k *= 10
    n //= 10
return ans
```

Invariant: when the loop is about to process the digit at place value `10^m`, `ans` already equals the number formed by the nonzero digits below place `m`, in their original relative order, and `k = 10^(count of those digits)`. Placing digit `x` as `k * x + ans` puts `x` exactly `k` powers above the lower part - which is precisely its position after the zeros below it are removed - so each surviving digit lands with the right multiplier, `10^(number of nonzero digits to its right)`. Skipping zeros leaves `k` untouched, which is what makes gaps collapse. Since `n >= 1`, at least one nonzero digit exists, so no leading-zero ambiguity arises.

## Complexity

- **Time:** `O(log n)` - at most 16 digit iterations for `n <= 10^15`.
- **Space:** `O(1)` - two scalars.

## Edge cases

- No zeros in `n`: the result equals `n`, every digit passes through.
- Trailing zeros, e.g. `n = 10`: they vanish and the answer is `1`, not `10`.
- Interior zeros, e.g. `1020030` becomes `123`.
- `n = 1`: the loop runs once and returns `1`.
- The result never exceeds `n`, so 64-bit integers are safe; in JavaScript keep `n <= 10^15` within `Number.MAX_SAFE_INTEGER`.
