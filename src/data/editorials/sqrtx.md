Return the integer square root of a non-negative 32-bit integer - the largest `r` with `r*r <= x` - without using a built-in power or square-root operator. The bound `x <= 2^31 - 1` is the constraint that matters: the answer is at most 46340, so a linear scan up to `x` is far too slow, but more subtly `mid * mid` can overflow a 32-bit integer in fixed-width languages and wrap into a negative number. The naive trap is floating point: `int(x ** 0.5)` is off by one for some inputs because of rounding, and the problem explicitly forbids the operator anyway.

## The key observation

The predicate `mid * mid <= x` is monotone: true for every `mid` up to the answer and false after it. A monotone predicate over a sorted range is exactly what binary search is for. And `mid * mid <= x` can be checked without multiplication as `mid <= x // mid`, which never overflows and is equivalent for positive `mid` (integer division rounds down: if `mid*mid <= x` then `x // mid >= mid`, and conversely).

## Approach

Binary search for the last true value on `[0, x]`:

- `l = 0`, `r = x`; the answer is always inside this range (`sqrt(x) <= x` for `x >= 1`, and `x = 0` gives `0`).
- Use the upper midpoint `mid = (l + r + 1) // 2`. With the lower midpoint, `l = mid` could stall when `r = l + 1`; the upper one guarantees progress.
- If `mid > x // mid` (i.e. `mid*mid > x`), the answer is strictly below `mid`: `r = mid - 1`. Otherwise `mid` is feasible: `l = mid`.
- Loop while `l < r` and return `l`.

```text
l = 0
r = x

while l < r:
    mid = (l + r + 1) // 2
    if mid > x // mid:
        r = mid - 1
    else:
        l = mid

return l
```

Invariant: `l` is feasible (`l*l <= x`, or `l = 0`) and `r` is at or above the answer, with the answer in `[l, r]`. A rejected midpoint is infeasible, so the answer lies below it; an accepted one is feasible, so the answer is at least it. Each iteration either raises `l` or lowers `r`, and the range shrinks, so the loop ends with `l == r`, which must be the largest feasible value. The upper midpoint keeps `mid > l` whenever `l < r`, so `l = mid` always makes progress and the loop terminates.

## Complexity

- **Time:** `O(log x)` - the range halves each iteration, about 31 iterations at the bound.
- **Space:** `O(1)`.

## Edge cases

- `x = 0`: the loop does not run, returns `0`.
- `x = 1`: returns `1`.
- `x = 2`: returns `1` (`1*1 <= 2 < 4`).
- `x = 8`: returns `2` - the floor of `2.828...`.
- Perfect squares (`4`, `9`, `2147395600 = 46340^2`): return the exact root.
- `x = 2^31 - 1`: returns `46340`, the largest value whose square fits, and `x // mid` avoids overflow.
