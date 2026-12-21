Three people sit on a number line at positions `x`, `y` and `z`; only Person 3 stays put, while Persons 1 and 2 walk toward it at the same speed. Return `1` or `2` for the first arrival, `0` for a tie. The trap is comparing `x` and `y` directly: that is wrong whenever `z` is not between them. For `x = 1, y = 2, z = 5`, Person 2 is closer even though `x` is smaller. What matters is each person's distance to `z`, namely `|p - z|`.

## Approach

- Compute `a = abs(x - z)` and `b = abs(y - z)`.
- Equal distances mean equal travel time, so return `0`.
- Otherwise return `1` if `a < b`, else `2`.

```text
a = abs(x - z)
b = abs(y - z)
if a == b:
    return 0
if a < b:
    return 1
return 2
```

Both people move at the same speed, so arrival time is `distance / speed` and comparing distances is exactly comparing arrival times; a tie occurs precisely when the distances are equal. The absolute value handles all three layouts - `z` between the two, `z` outside both, or `z` coinciding with a person - without any special cases, and each branch returns the encoding the problem asks for.

## Complexity

- **Time:** `O(1)` - two subtractions, two absolute values, two comparisons.
- **Space:** `O(1)`.

## Edge cases

- `z` equals `x`: `a = 0`, so Person 1 wins (`1`) unless `y` is also at `z`, in which case both arrive instantly and the answer is `0`.
- `z` outside both people on the same side: the nearer one still wins by distance.
- `x == y`: distances are equal, answer `0`.
- All three positions equal: `a = b = 0`, answer `0`.
- `z` between `x` and `y`: distances are measured in opposite directions but compare correctly.
- Negative positions would work too - `abs` does not care about sign - although the constraints are positive.
