A number is valid if it contains the digit `x` somewhere but does not start with `x`. With $0 \le n \le 10^5$, this is a few digits at most, so the whole computation is a short walk over the digits of `n`. The trap is thinking of `n` as a string with a leading-digit special case, and mishandling the single-digit case: `n = x` contains `x` but also starts with it, so it is invalid.

## The key observation

Peel digits off the right with `% 10` and `// 10`. Every digit removed is a non-leading digit, so it can only contribute to "contains `x`". When the loop stops, the remaining single digit is exactly the leading digit, so it is checked separately with one comparison. No string conversion, no index bookkeeping.

## Approach

- Initialize `has_x = false`.
- While `n > 9`: OR `has_x` with `n % 10 == x`, then `n //= 10`.
- When the loop ends, `n` is the leading digit (for `n = 0` the loop never runs and `0` is the leading digit).
- Return `has_x and n != x`.

```text
has_x = false
while n > 9:
    has_x = has_x or (n % 10 == x)
    n = n // 10
return has_x and n != x
```

The invariant is that throughout the loop, `has_x` records whether any digit removed so far equals `x`, and the current `n` is the number formed by the remaining, not-yet-removed digits - so `n <= 9` at the end means exactly the leading digit remains. The two conditions of validity are then disjoint and complete: presence of `x` anywhere, tested only over non-leading positions, plus the leading digit itself differing from `x`. Since `x` in `[0, 9]` and `n` is a nonnegative integer, every case is a plain digit comparison.

## Complexity

- **Time:** $O(\log n)$ - one iteration per digit of `n`, at most 6.
- **Space:** $O(1)$.

## Edge cases

- `n = 101, x = 0`: `0` appears in a non-leading position, leading digit `1`, so `true`.
- `n = 232, x = 2`: `2` appears only as the leading digit, so `false`.
- Single digit equal to `x`: contains and starts with `x`, so `false`.
- `n = 0, x = 0`: `0` is the leading digit, so `false`; for any other `x`, `has_x` stays false.
- `x = 0` with `n` a power of ten: valid, because the trailing zeros are non-leading.