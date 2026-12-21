Reversing an integer means writing its digits backwards and dropping any leading zeros that appear, so `12300` reverses to `321`. Given `num`, reverse it, reverse the result again, and report whether the final value equals `num`. With `num <= 10^6` the constraint is tiny, and the naive trap is to actually implement two reversals - it passes, but it hides the real invariant and invites off-by-one digit bugs.

## The key observation

The first reversal turns `num`'s trailing zeros into leading zeros, which are discarded. So a nonzero `num` that ends in `0` can never come back: `1800 -> 81 -> 18`. If `num` does not end in `0`, no digit is lost in either reversal, and reversing twice is the identity. Zero is its own reversal at every step.

## Approach

The reference reduces the whole process to the last digit: return true when `num` is `0` or does not end in `0`.

```text
if num == 0:
    return true
return num % 10 != 0
```

Write `num = m * 10^t` with `t >= 0` and `m` not divisible by `10`. Reversing drops exactly the `t` trailing zeros, giving `reverse(m)`, and since `m` has no trailing zero, reversing again restores `m`. If `t = 0` then `m = num` and the answer is true. If `t > 0` and `num > 0` then `m != num` and the answer is false. For `num = 0` both reversals are `0`, so it is the one exception that must be returned true explicitly.

## Complexity

- **Time:** `O(1)` - one modulo check.
- **Space:** `O(1)`.

An honest digit-by-digit implementation would be `O(d)` time and space in the number of digits `d = log10(num)`, which is at most 7 here - either way the bounds are irrelevant. The point is the invariant, not the cost.

## Edge cases

- `num = 0`: true, even though it ends in `0`.
- `num = 10`: `1 -> 1`, false.
- `num = 101`: `101 -> 101`, true - interior zeros survive.
- `num = 120`: `21 -> 12`, false.
- Any single nonzero digit: true.
