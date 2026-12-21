Given a positive integer `num` (up to $2^{31} - 1$), decide whether it is a perfect square without using a built-in square root. The range matters: the root is at most 46341, so a linear scan would pass, but the intended bound is logarithmic, and floating-point `sqrt` is dangerous near the top of the range where doubles stop representing every integer exactly - and is forbidden anyway. The naive traps are comparing `sqrt(num)` against its floor as a float, and squaring a midpoint in 32-bit arithmetic, which overflows.

## The key observation

The predicate $P(v) = (v^2 \ge num)$ is monotone: false for every $v$ below $\lceil\sqrt{num}\rceil$ and true from there on. Binary search finds that boundary, and `num` is a perfect square exactly when the boundary squared equals `num`.

## Approach

Binary search the interval `[1, num]` for the smallest `v` with $v^2 \ge num$:

- Maintain `l = 1`, `r = num`.
- While `l < r`: `mid = l + (r - l) / 2`; if $mid^2 \ge num$, `r = mid`, else `l = mid + 1`.
- Return whether `l * l == num`.

The three reference solutions express the same boundary search with different overflow precautions: Python uses `bisect_left` over `range(1, num + 1)` with `key=lambda v: v * v` (arbitrary-precision ints, so no overflow), C++ promotes to `1LL` before multiplying, and TypeScript compares `mid >= num / mid` instead of squaring.

```text
l = 1
r = num
while l < r:
    mid = l + (r - l) // 2
    if mid * mid >= num: r = mid
    else: l = mid + 1
return l * l == num
```

The loop invariant is that the boundary lies in `[l, r]`: every value below `l` has a square strictly smaller than `num`, and `r` has a square at least `num`. Each step discards a half that cannot contain the first `v` with $v^2 \ge num$. At termination `l == r` is that first value, i.e. $\lceil\sqrt{num}\rceil$. For a perfect square the ceiling is the exact root; for any other number it is strictly larger, so its square overshoots. Hence the final equality test is exactly the answer.

## Complexity

- **Time:** `O(log num)` - the interval halves each iteration, with constant work per step.
- **Space:** `O(1)`.

## Edge cases

- `num = 1`: `l = r = 1` and `1 == 1`, true.
- `num = 2`: the boundary is 2, and `4 != 2`, false.
- `num = 4`: the boundary is 2, true.
- `num = 2^31 - 1`: since $46340^2 = 2147395600 < num < 46341^2$, the boundary is 46341 and the answer is false.
- Large squares such as $2147395600 = 46340^2$: true, found exactly by the search.
- Overflow: `mid * mid` exceeds 32-bit range near the top, so use 64-bit arithmetic or the division form.
