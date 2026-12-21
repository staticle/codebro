Given an even-length integer array, can we reorder it into pairs `(x, 2x)` - that is, arrange it so `arr[2i + 1] == 2 * arr[2i]` for every pair index? The naive trap is sorting ascending and greedily matching each value with its double: that works for positive numbers but fails for negatives, where the double of `-4` is `-8`, which sorts before it. Zero is a second trap: `2 * 0 == 0`, so zeros pair only among themselves and need an even count. The reference solution avoids both by ordering values by absolute value instead.

## The key observation

For any value `x`, its only possible partners are `x / 2` and `2x`. Exactly one of those has smaller absolute value than `x` (for `x != 0`): if `x > 0`, then `|x/2| < |x| < |2x|`; if `x < 0`, the same holds because `2x` is more negative. So when we process distinct values in increasing absolute value, any smaller partner has already been consumed, which forces `x` to pair with `2x`.

## Approach

Count frequencies of all values. If the count of zero is odd, return false - zeros can only pair with each other. Sort the distinct values by absolute value, then walk them in that order: for each `x`, if there are fewer remaining copies of `2x` than of `x`, the pairing is impossible and we return false; otherwise subtract the copies of `x` from the copies of `2x`, committing those pairs. If every value passes, the multiset decomposes completely into doubled pairs and we return true.

```text
freq = counts of arr
if freq[0] is odd: return false
for x in distinct values sorted by |x|:
    if freq[2 * x] < freq[x]: return false
    freq[2 * x] -= freq[x]
return true
```

## Correctness

Consider the first value `x` (smallest nonzero absolute value) that still has copies left. Its smaller partner `x / 2` has smaller absolute value and was processed earlier; whatever copies of `x` existed then were either consumed as doubles of `x / 2` or left over because `x / 2` ran out. In the latter case, the leftover copies of `x` cannot pair with `x / 2` anymore, so they must pair with `2x`. More generally, at each step every remaining copy of `x` is forced to pair with `2x`, so the check `freq[2x] >= freq[x]` is necessary, and subtracting is the only possible commitment. If it succeeds for all values, each value's copies are accounted for by its double, producing a valid global pairing. Zeros are separate because their double is themselves; an even count is both necessary and sufficient.

## Complexity

- **Time:** `O(n + k log k)` where `n` is the array length and `k` the number of distinct values - counting is linear, sorting keys dominates, and each key is visited once.
- **Space:** `O(k)` for the frequency map.

## Edge cases

- Odd number of zeros: false, since one zero would be left unpaired.
- `[4, -2, 2, -4]`: processing `-2` pairs it with `-4`, then `2` with `4` - true.
- `[3, 1, 3, 6]`: the odd count of `3` leaves it without a double - false.
- Negative values only: ordering by absolute value still pairs each with its double.
- Values whose double exceeds the input range: the frequency lookup simply returns zero.
- Already paired input like `[1, 2, 2, 4]`: `1` consumes one `2`, then the remaining `2` consumes `4` - true.
