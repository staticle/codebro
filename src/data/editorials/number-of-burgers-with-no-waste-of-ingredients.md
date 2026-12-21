A jumbo burger uses 4 tomato slices and 1 cheese slice; a small burger uses 2 tomato slices and 1 cheese slice. Given `tomatoSlices` and `cheeseSlices`, return `[jumbo, small]` if both ingredients can be used exactly, otherwise `[]`.

The naive trap is to loop over possible jumbo counts and test the remainder - `cheeseSlices` can be `10^7`, and the answer is really a two-equation system that solves in constant time.

## Approach

Let `x` be jumbo burgers and `y` small ones. Using everything means:

- `x + y = cheeseSlices` (one cheese slice each)
- `4x + 2y = tomatoSlices`

Twice the first equation is `2x + 2y = 2 * cheeseSlices`; subtracting it from the second gives `2x = tomatoSlices - 2 * cheeseSlices`. The reference solutions instead compute `k = 4 * cheeseSlices - tomatoSlices = 2y`, then `y = k / 2` and `x = cheeseSlices - y`. Return `[x, y]` when `k` is even and both counts are nonnegative, else `[]`.

```text
k = 4 * cheeseSlices - tomatoSlices
y = k / 2
x = cheeseSlices - y
if k odd or x < 0 or y < 0:
    return []
return [x, y]
```

The two equations have a unique solution when they are independent, and the formulas compute it: `y = k/2` and `x = cheese - y`. The checks reject exactly the cases where that solution is not a pair of whole, nonnegative burger counts. `k` odd means `y` is not an integer. `y < 0` means there are fewer than 2 tomato slices per cheese slice. `x < 0` means there are more than 4 tomato slices per cheese slice. When all checks pass, substituting `x` and `y` back satisfies both equations, so no ingredients remain. Conversely any valid answer must satisfy the equations, so it equals the computed solution - no other pair can be returned.

## Complexity

- **Time:** `O(1)` - a few arithmetic operations.
- **Space:** `O(1)`.

## Edge cases

- `tomatoSlices = 0, cheeseSlices = 0`: returns `[0, 0]`.
- Odd `tomatoSlices`: always `[]`, since `4x + 2y` is even.
- `tomatoSlices > 4 * cheeseSlices`: `x` would be negative, `[]`.
- `tomatoSlices < 2 * cheeseSlices`: `y` would be negative, `[]`.
- Maximum values (`10^7`): `4 * cheeseSlices` is `4 * 10^7`, which fits comfortably in 32-bit signed arithmetic, though fixed-width languages should still use a wide enough type.
