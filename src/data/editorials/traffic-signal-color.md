The signal's state is a pure function of the remaining time: `timer == 0` is Green, `timer == 30` is Orange, `30 < timer <= 90` is Red, and everything else is Invalid. The constraints (`0 <= timer <= 1000`) make this a boundary-reading exercise rather than an algorithmic one: every wrong answer on this problem is an off-by-one at 0, 30, or 90. The return type is a string, so the four outcomes are `"Green"`, `"Orange"`, `"Red"`, and `"Invalid"`.

## Approach

Write the four cases as an ordered chain of tests and return the first match, falling through to Invalid. The first three tests are mutually exclusive - 0 and 30 are distinct values, and the Red range excludes 30 through its strict lower bound - so their order does not affect the result; only the final fallthrough matters. A common slip is writing the Red condition as `timer >= 30`, which would swallow the Orange value, or using `timer < 90`, which would mislabel 90.

```text
if timer == 0: return "Green"
if timer == 30: return "Orange"
if 30 < timer <= 90: return "Red"
return "Invalid"
```

The four branches partition the input range: `{0}`, `{30}`, the interval `(30, 90]`, and the complement within `[0, 1000]`. A value satisfying exactly one branch returns its color; a value in the complement - including every `timer` from 1 to 29 and everything above 90 - falls through to Invalid. Walk through the examples: `timer = 60` skips the first two tests and satisfies `30 < 60 <= 90`, returning Red; `timer = 5` satisfies nothing, returning Invalid; `timer = 1000` and `timer = 91` behave the same way, since the logic is range-based and needs no knowledge of the upper constraint bound.

## Complexity

- **Time:** `O(1)` - a constant number of comparisons.
- **Space:** `O(1)`.

## Edge cases

- `timer = 0` is Green, not Invalid: zero is a legal state and must be tested first or separately.
- `timer = 30` is Orange; the Red condition's lower bound is strict, so 30 never double-matches.
- `timer = 90` is Red because the upper bound is inclusive; `timer = 91` is Invalid.
- `timer` from 1 to 29 is Invalid - only exactly 30 is Orange.
- Values near the constraint bound, such as 991 or 1000, are Invalid by the same fallthrough; no special handling is needed.
- The tests are exclusive, so restructuring them as an if/else-if chain or a switch produces identical behavior.
