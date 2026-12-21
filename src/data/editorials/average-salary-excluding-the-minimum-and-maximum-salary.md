We are given the salaries of `n` employees, all distinct, and must return the average after excluding exactly one minimum and one maximum. With `n <= 100` there is no subtlety in the computation, and the naive trap is only incidental overhead: sorting the array to drop its ends is `O(n log n)` when a single pass is enough. The uniqueness guarantee matters - it is what makes "the minimum" and "the maximum" exactly two elements rather than a whole tie group.

## Approach

- Walk the array once, accumulating the sum while tracking the smallest and largest value.
- Subtract the tracked minimum and maximum from the sum.
- Divide by `n - 2` as a floating-point value.

```text
s = 0, mi = +infinity, mx = -infinity
for x in salary:
    s += x
    mi = min(mi, x)
    mx = max(mx, x)
return (s - mi - mx) / (n - 2)
```

Because the values are distinct, exactly one element equals `mi` and exactly one equals `mx`, so `s - mi - mx` is precisely the sum of the remaining `n - 2` salaries, and dividing by their count gives the requested average. The one-pass loop computes the same sum as `sum(salary)` and the same extremes as `min` and `max`, so no sorting or second pass changes the result. The division must be floating point - with integer division the numerator would be truncated, which is why the reference implementations cast or use a floating-point literal.

## Complexity

- **Time:** `O(n)` - one pass over the array.
- **Space:** `O(1)` - three scalars.

## Edge cases

- `n = 3`: the answer is the single middle salary.
- The maximum sum is `100 * 10^6 = 10^8`, which fits comfortably in a 32-bit signed integer.
- The input is unsorted and the extremes can be anywhere; the running min/max does not care.
- Values are unique, so there is never a tie deciding which element to exclude.
- The result need not be an integer - the average is returned as a float and judged within `10^-5`.
