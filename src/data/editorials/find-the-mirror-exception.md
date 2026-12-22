An integer is a Mirror Exception when its digit reversal - leading zeros dropped - is not present in the array. Return its value, or `-1` if none exists; at most one distinct value can be an exception. The naive trap is to work with positions or occurrences instead of values: the definition is about presence, so a set of values is all the structure needed, and duplicates of the exception should still yield the value once.

## Approach

Put every value into a set. Walk the array in order, reverse the digits arithmetically, and return the first value whose reversal is absent from the set; if the walk finishes, return `-1`.

```text
present = set(nums)
for x in nums:
    y = 0
    t = x
    while t > 0:
        y = y * 10 + t % 10
        t = t // 10
    if y not in present:
        return x
return -1
```

The digit loop peels off the last digit of `t` and appends it to `y`, which is exactly the reversal with leading zeros automatically discarded - reversing `120` builds `21`, not `021`. Membership is checked against the full set, matching "produces an integer that is not in `nums`" (presence, not multiplicity). The guarantee that at most one distinct exception exists means returning the first offending occurrence returns the unique value; repeated copies of it all reverse to the same absent number. Palindromes reverse to themselves, which are present by construction, so they are never returned.

## Complexity

- **Time:** `O(n log V)` - each reversal costs the number of digits of the value.
- **Space:** `O(n)` for the set.

## Edge cases

- `[7]`: the reversal is `7`, which is present, so `-1`.
- `[100]`: the reversal is `1`; if `1` is absent, return `100`.
- `[19, 91]`: each reversal is present, so `-1`.
- `[10, 1]`: `10` reverses to `1` (present) and `1` reverses to itself, so `-1`.
- Duplicates of the exception value: return the value once, as guaranteed.
- Trailing zeros in `x` become leading zeros and vanish.

