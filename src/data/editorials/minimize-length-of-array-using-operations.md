Replace any two positive elements by their remainder (then drop the originals), as often as you like, and minimize the final length. With up to `10^5` elements of size `10^9`, simulating choices is hopeless; the answer depends only on the minimum and how many times it occurs.

## The key observation

Let `mn` be the minimum. An operation never increases the minimum: `a % b < b`, and the other elements are untouched. Two regimes follow.

- **Every element is a multiple of `mn`.** Any positive remainder is again a multiple of `mn`, hence at least `mn`. Pairing `mn` with a larger multiple `z` computes `mn % z = mn`, which discards `z` for free. The `c` copies of `mn`, however, can only be paired among themselves, and each such pair collapses to a single `0` - so at best `ceil(c / 2)` elements survive.
- **Some element is not a multiple of `mn`.** Then `x % mn` is a positive value `r < mn`. Once a value below `mn` exists, keep the current minimum `v` and eliminate any larger `z` with `v % z = v`. Everything else can be consumed this way, leaving length `1`.

## Approach

- Compute `mi = min(nums)`.
- If any `x % mi != 0`, return `1`.
- Otherwise return `(count(mi) + 1) // 2`.

```text
mi = min(nums)
cnt = 0
for x in nums:
    if x % mi != 0: return 1
    if x == mi: cnt += 1
return (cnt + 1) // 2
```

In the second case the elimination strategy is constructive: the minimum `v` (which is below `mn`) survives every operation `v % z = v` while `z` disappears, one element at a time, so exactly one element remains and the answer cannot be smaller. In the first case no operation can ever create a positive value below `mn`, and every operation involving two copies of `mn` turns them into one `0`; zeros can never be selected again, so `c` copies yield at least `ceil(c / 2)` final elements. Pairing each `mn` with a larger multiple removes those elements at no cost, and pairing the copies among themselves achieves the bound, so the formula is tight.

## Complexity

- **Time:** `O(n)` - one pass to find the minimum and the count.
- **Space:** `O(1)`.

## Edge cases

- A single element: `(1 + 1) // 2 = 1`.
- `[5, 5]`: one pair becomes `0`, answer `1`.
- `[5, 5, 5]`: one pair becomes `0`, one `5` remains, answer `2`.
- `[2, 4, 6]`: all multiples of `2`, one copy of it, answer `1`.
- `[1, 4, 3, 1]`: everything is divisible by `1`, two copies, answer `1`.
- All values equal: the answer is `ceil(n / 2)`.
