Given up to 1000 integer points, decide whether they all lie on one straight line. The naive trap is to compare slopes as `(y2 - y1) / (x2 - x1)`: it divides by zero for vertical lines and compares floating-point values that can disagree for points that are mathematically collinear. The constraints are small, but exact arithmetic is the constraint that matters.

## Approach

- Take the first two points `p0 = (x1, y1)` and `p1 = (x2, y2)` as the direction. They are distinct (no duplicate points), so the direction is non-zero.
- For every remaining point `p = (x, y)`, check the cross product: `(x - x1) * (y2 - y1) == (y - y1) * (x2 - x1)`.
- Return `false` at the first point that violates it, and `true` if none does.

The left side is the cross product of `p1 - p0` and `p - p0` up to sign. It is zero exactly when the two vectors are parallel. Since `p1 - p0` is non-zero, that means `p - p0` is a scalar multiple of it, i.e. `p` lies on the unique line through `p0` and `p1`.

```text
x1, y1 = coordinates[0]
x2, y2 = coordinates[1]
for x, y in coordinates[2:]:
    if (x - x1) * (y2 - y1) != (y - y1) * (x2 - x1):
        return false
return true
```

Every point passes the test exactly when it is collinear with the first two, and two distinct points always define a line, so the answer is correct. The test uses only integer multiplication and subtraction: no division, so vertical lines need no special case, and no rounding, so collinear points cannot be misclassified. With two points the loop is empty and the answer is `true`, which is correct since any two distinct points form a line.

## Complexity

- **Time:** `O(n)` - one cross product per point.
- **Space:** `O(1)`.

## Edge cases

- Exactly two points: `true`.
- Vertical line: `x2 == x1`, and the condition reduces to `(x - x1) * (y2 - y1) == 0`, which holds only for points with the same `x`.
- Horizontal line: symmetric case, handled the same way.
- Negative coordinates: differences are exact integers, so sign causes no trouble.
- Large coordinates: with the given bounds each product is at most about `4 * 10^8`; for larger inputs 64-bit arithmetic is the safe choice.
- Duplicate points (excluded by the constraints) would make the direction zero and the test vacuous, which is why the guarantee matters.
