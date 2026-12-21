Given `num` up to $10^5$, decide whether some non-negative integer `x` satisfies `x + rev(x) = num`, where `rev` drops leading zeros (`rev(120) = 21`). The naive traps are searching far beyond `num` or reaching for digit DP. The simple bound kills both: `rev(x) >= 0` forces `x <= num`, leaving at most $10^5+1$ candidates, so brute force is tiny.

## Approach

```text
for x = 0 .. num:
    y = 0
    t = x
    while t > 0:
        y = y * 10 + t % 10
        t //= 10
    if x + y == num: return true
return false
```

This is exactly the reference: try every `x` in `[0, num]` and compute its reversal numerically. `rev(0) = 0` because the loop does not run and `y` stays 0.

If `x + rev(x) = num` for some non-negative `x`, then `x <= num` since `rev(x) >= 0`; the loop examines every such `x`. The digit loop computes `rev(x)` exactly - it builds the reversal while discarding leading zeros - so the comparison `x + y == num` is a faithful witness test. Returning on the first success means the function returns true iff a witness exists.

## Complexity

- **Time:** $O(num \cdot \log num)$ - at most $10^5$ candidates with at most six digits each.
- **Space:** $O(1)$.

## Edge cases

- `num = 0`: `x = 0` works (`0 + 0`), returns true.
- `num = 1`: no witness, returns false.
- `num = 2`: `x = 1` gives `1 + 1`.
- `num = 11`: `x = 10` gives `10 + 1`.
- `x` ending in zeros: handled by the numeric loop, e.g. `100` reverses to `1`.
- `num = 443` returns true (`172 + 271`), while `63` returns false.
- `num = 181` returns true (`140 + 41`).
