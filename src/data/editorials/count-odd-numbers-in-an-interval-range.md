Given `low` and `high` (both non-negative, `high` up to `10^9`), count how many odd integers lie in the closed interval `[low, high]`. The range can be a billion wide, so walking it one integer at a time is the naive trap - it is correct but far too slow for repeated calls. Since parity alternates, the count has a closed form: count odds in `[0, high]` and subtract odds in `[0, low - 1]`.

## Approach

1. For `n >= 0`, the odds in `[0, n]` are `1, 3, ...`, which number `floor((n + 1) / 2)`, written `(n + 1) >> 1`.
2. The odds in `[0, low - 1]` number `floor(low / 2)`, written `low >> 1`.
3. Subtract: `((high + 1) >> 1) - (low >> 1)`. That expression is the whole reference solution.

The shifts are safe because both arguments are non-negative: an arithmetic right shift of a non-negative integer is floor division by two. The same expression can be read as a prefix sum over the parity sequence.

```text
count_odds(low, high):
    odds_from_zero_to_high = (high + 1) >> 1
    odds_from_zero_to_low_minus_one = low >> 1
    return odds_from_zero_to_high - odds_from_zero_to_low_minus_one
```

The prefix interpretation is the correctness argument. Let `P(n)` be the number of odds in `[0, n]`. The interval `[low, high]` is exactly `[0, high]` minus `[0, low - 1]` (disjoint, since `low - 1` and `low` are adjacent), so the number of odds in it is `P(high) - P(low - 1)`, and the formula computes precisely that. Every odd in the interval is counted once in `P(high)` and never in `P(low - 1)`; every odd below `low` appears in both and cancels; even numbers appear in neither.

## Complexity

- **Time:** `O(1)` - two shifts and a subtraction.
- **Space:** `O(1)` - no auxiliary structures.

## Edge cases

- `low == high`: returns `1` for an odd value and `0` for an even one.
- `low = 0`: reduces to `(high + 1) >> 1`, the odds in `[0, high]`.
- `[8, 10]`: `5 - 4 = 1` (only `9`).
- `[3, 7]`: `4 - 1 = 3` (`3, 5, 7`).
- Values near `10^9`: no loop and no overflow concern within 64-bit arithmetic.
