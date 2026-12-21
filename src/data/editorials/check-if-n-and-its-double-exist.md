Decide whether the array contains two distinct indices `i != j` with `arr[i] == 2 * arr[j]`. With at most 500 elements, a double loop passes, but the set solution is both simpler and linear. The naive traps are checking the set before inserting the current value (which lets an element pair with itself - visible with zeros) and testing only `2 * x` instead of both orientations, since the larger element of the pair may come first or second.

## Approach

Sweep once, keeping a set of values already seen. For the current `x`, a valid pair exists if `2 * x` is in the set (the current value is the double) or if `x` is even and `x / 2` is in the set (the current value is the half). Either way the other index is strictly earlier, so `i != j` holds. Then insert `x`. The evenness guard matters: for odd `x`, integer division by two would fabricate a half that cannot satisfy the equation.

```text
seen = empty set
for x in arr:
    if (2*x in seen) or (x is even and x/2 in seen):
        return true
    seen.add(x)
return false
```

If a valid pair exists, let `i` be its later index. The earlier value is either `2 * arr[i]` or `arr[i] / 2`, and since it was already inserted, the test at `i` succeeds. Conversely, every hit comes from an earlier, distinct index whose value is exactly the double or the half of `x`, so it witnesses a real pair. For `x = 0`, both `2*x` and `x/2` are zero, so two zeros pair up only when a previous zero is in the set - exactly the `i != j` requirement.

## Complexity

- **Time:** $O(n)$ expected - one pass with constant-time hash lookups.
- **Space:** $O(n)$ for the set.

## Edge cases

- `[0, 0]`: true; the second zero finds the first.
- `[0, 1]`: false; no previous double or half.
- Negative values: `[-2, -4]` is true, since -4 is twice -2.
- Duplicates other than zero: `[2, 2]` is false, because 2 is neither twice nor half of 2.
- Odd values: the half test is skipped, avoiding false matches from integer division.
