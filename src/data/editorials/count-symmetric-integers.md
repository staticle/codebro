`high` is at most `10^4`, so there are at most ten thousand candidates. The only subtlety is the definition itself: a number is symmetric when it has an even number of digits and the digit sums of its two halves agree. A digit DP or a counting-by-prefix formula would be a lot of machinery for a range this small; checking each number directly is simpler and fast enough.

## Approach

Iterate `x` from `low` to `high` inclusive. Convert it to a string; if the length is odd, skip it. Otherwise split at the middle and compare the sum of the left digits with the sum of the right digits, counting the matches.

```text
ans = 0
for x = low .. high:
    s = digits of x
    if length(s) is odd: continue
    h = length(s) / 2
    if sum(s[0 .. h-1]) == sum(s[h ..]): ans += 1
return ans
```

Each iteration evaluates exactly the definition: odd-length numbers are rejected because they cannot be split into two equal halves, and even-length numbers are accepted precisely when the two half sums match. The loop covers every integer of the inclusive range once, so the counter equals the number of symmetric integers in `[low, high]`.

## Complexity

- **Time:** `O((high - low + 1) * log10(high))` - at most `10^4` numbers with at most 5 digits each.
- **Space:** `O(log10(high))` for the digit string.

## Edge cases

- One-digit numbers: odd length, never symmetric.
- `10`: halves `1` and `0`, not symmetric.
- `1001`: halves `10` and `01`, sums `1` and `1` - symmetric even though the digits are not a palindrome.
- Bounds are inclusive; `low == high` checks a single number.
- Positive integers have no leading zeros in their decimal representation, so the halves are compared exactly as written.
- `11` and `22` are symmetric, `12` is not; the range example `[1200, 1230]` contains `1203`, `1212`, `1221` and `1230`.
