Rearrange the digits of `num` to get the smallest possible value with no leading zeros, keeping the sign. Since `|num| <= 10^15`, there are at most 16 digits - small enough to count them, but far too many to enumerate permutations (16! is enormous). The trap is treating negatives like positives: for a negative number the smallest value is the most negative one, so its digits must be arranged to maximize the magnitude.

## Approach

- Count occurrences of each digit 0-9 in `|num|`.
- If `num < 0`: append the digits in descending order to build the largest number, then negate.
- If `num >= 0`: when a zero exists, the leading digit must be the smallest nonzero digit (consume one copy); when no zero exists, appending in ascending order already starts with the smallest nonzero digit. Then append all remaining digits in ascending order - zeros included, right after the lead.
- Build the value numerically (`ans = ans * 10 + d`) rather than through a string, which also avoids 32-bit overflow concerns.

```text
cnt = digit counts of |num|
ans = 0
if num < 0:
    for d = 9 down to 0:
        repeat cnt[d]: ans = ans * 10 + d
    return -ans
if cnt[0] > 0:
    for d = 1..9:
        if cnt[d] > 0: ans = d; cnt[d] -= 1; break
for d = 0..9:
    repeat cnt[d]: ans = ans * 10 + d
return ans
```

For a positive number every valid arrangement has the same length, so comparing values is comparing digit strings lexicographically. The leading digit must be nonzero; choosing anything larger than the smallest available nonzero digit makes the number larger, and after the lead is fixed, ascending order of the rest is lexicographically smallest. For a negative number, `-A < -B` exactly when `A > B`, so minimizing means maximizing the digit string, which is descending order - and a leading zero there is harmless because it only makes the magnitude smaller.

## Complexity

- **Time:** `O(d)` for `d <= 16` digits, i.e. `O(log num)`.
- **Space:** `O(1)` - a ten-entry count array.

## Edge cases

- `num = 0`: the count loop never runs and the answer is 0.
- Single digit, positive or negative: returned unchanged.
- Positive with zeros, e.g. 310: lead 1, then 0, 3 gives 103.
- Negative with zeros, e.g. -7605: descending gives 7650, so the answer is -7650.
- Duplicate digits, e.g. 100: the only valid arrangement is 100.
- The magnitude can exceed 32-bit range, so 64-bit arithmetic is needed - the Java reference returns `long`.
