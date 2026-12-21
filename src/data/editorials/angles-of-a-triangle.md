Given three side lengths, return the triangle's three internal angles in degrees sorted in non-decreasing order, or an empty array if the sides cannot form a triangle with positive area. The naive trap is reaching for the law of cosines without checking degeneracy first: sides like `[2, 4, 2]` satisfy no strict inequality, and an unchecked `acos` would be handed an argument outside `[-1, 1]` or, worse, a boundary value that silently produces a zero-area "triangle" with angles like `[0, 0, 180]`.

## The key observation

Sort the sides first. Then the smallest side lies opposite the smallest angle, so the angles computed by the law of cosines come out already in non-decreasing order - no second sort is needed - and the third angle follows from `180 - A - B`, costing one fewer inverse cosine.

## Approach

Sort `sides` into `a <= b <= c`. If `a + b <= c`, the triangle inequality fails - equality gives zero area - so return `[]`. Otherwise compute the angle `A` opposite `a` and the angle `B` opposite `b` with the law of cosines, converting from radians with `degrees(acos(...))`, and set `C = 180 - A - B`.

```text
sort sides -> a <= b <= c
if a + b <= c: return []
A = degrees(acos((b^2 + c^2 - a^2) / (2 * b * c)))
B = degrees(acos((a^2 + c^2 - b^2) / (2 * a * c)))
C = 180 - A - B
return [A, B, C]
```

Correctness: the strict check `a + b > c` is exactly the condition for positive area, and it also keeps each `acos` argument strictly inside `(-1, 1)` - for instance `(b^2 + c^2 - a^2) < 2bc` rearranges to `(b - c)^2 < a^2`, i.e. `|b - c| < a`, which follows from `a + b > c` and `a + c > b`. Since `a <= b <= c`, the angle opposite `a` is the smallest and the angle opposite `c` the largest, so `[A, B, C]` is already sorted non-decreasingly. The sum of angles in a triangle is 180 degrees, so `C` computed by subtraction is exact up to floating-point rounding, well within the `10^-5` tolerance.

## Complexity

- **Time:** `O(1)` - sorting three elements and two inverse cosines.
- **Space:** `O(1)` beyond the output array.

## Edge cases

- `[2, 4, 2]`: degenerate (`2 + 2 = 4`), returns `[]`.
- `[3, 4, 5]`: right triangle, angles about `[36.87, 53.13, 90]`.
- Equilateral sides: `[60, 60, 60]`.
- Input order is irrelevant: sorting normalizes any permutation.
- Very flat valid triangles keep `acos` in range; the strict inequality is what guarantees it.
