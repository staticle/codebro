Add the fewest numbers, each with absolute value at most `limit`, so that the array's sum becomes `goal`, while every element still respects the bound. The naive trap is simulation: repeatedly add `±limit` until the sum catches up with `goal`. But `goal` reaches `10^9`, `limit` can be `1`, and `nums` itself can be `10^5` long - that loop can run a billion times. The second trap is the sum: `10^5` values of up to `10^6` reach `10^11`, far beyond a 32-bit integer, which is why the Java and C++ references accumulate into `long`.

## Approach

- Compute the current sum `s` of `nums` (in 64-bit arithmetic).
- The gap is `d = abs(s - goal)`.
- Each added element can move the sum by at most `limit`, and any leftover can be absorbed by one final element, so the answer is `ceil(d / limit)`.
- Implement the ceiling with integer arithmetic as `(d + limit - 1) / limit`.

```text
s = 0
for v in nums:
    s += v
d = abs(s - goal)
return (d + limit - 1) / limit
```

With `c` added elements the sum can change by at most `c * limit` in absolute value, so reaching a gap of `d` requires `c * limit >= d`, i.e. `c >= ceil(d / limit)`. That bound is attainable: for `c = ceil(d / limit)` add `c - 1` copies of `sign(goal - s) * limit` and one final element of size `d - (c - 1) * limit`, which lies in `[1, limit]` by construction (and for `d = 0` add nothing). Every added value respects the bound, so the lower bound is tight and the ceiling is exactly the minimum. The integer ceiling formula is exact because `d` and `limit` are non-negative: `(d + limit - 1) / limit` is the smallest integer `q` with `q * limit >= d`, and the division truncates.

## Complexity

- **Time:** `O(n)` - one pass over `nums` to sum it, then constant work.
- **Space:** `O(1)` - only the running sum and the gap.

## Edge cases

- `d = 0`: the answer is `0`; the formula gives `(limit - 1) / limit = 0`.
- `d` an exact multiple of `limit`: `(d + limit - 1) / limit = d / limit`, no wasted element.
- `limit = 1`: every unit of gap needs its own element, answer `d`.
- `goal` far below or far above the current sum: only `d` matters, the sign is absorbed by choosing negative or positive additions.
- Sum overflow: the Java and C++ references use `long` for a reason; `int` would wrap for large inputs.
- A single-element `nums` is handled identically - the loop does not assume a length.
- Negative `nums` entries are already inside the bound and simply contribute to `s`.
