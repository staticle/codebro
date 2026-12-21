We walk on a number line from the origin: `'L'` forces a step left, `'R'` a step right, and `'_'` is a wildcard that may go either way. After using every move, how far from the origin can we end up? With `n <= 50` there are at most `2^50` wildcard assignments, so trying them all - or a per-step greedy that decides each underscore on the spot - is the trap. The final position only depends on how many underscores went each way.

## The key observation

The fixed moves contribute `R - L`. If `uR` underscores go right and `uL` go left (`uR + uL = U`, the total number of underscores), the final position is `(R + uR) - (L + uL) = (R - L) + (uR - uL)`. Its absolute value is largest when all underscores push the same direction - toward whichever side already dominates - so the answer is `|L - R| + U`.

## Approach

Count the three characters in one pass and combine the counts:

- `L`, `R`, `U` = number of `'L'`, `'R'`, `'_'`.
- Return `abs(L - R) + U`.

```text
L = count of 'L' in moves
R = count of 'R' in moves
U = count of '_' in moves
return abs(L - R) + U
```

The fixed moves alone end at `d = R - L`. Any assignment of the underscores ends at `d + uR - uL`, and since `uR - uL = 2*uR - U` ranges over values between `-U` and `U` in steps of two, the absolute value is at most `|d| + U` by the triangle inequality: `|d + (uR - uL)| <= |d| + |uR - uL| <= |d| + U`. Assigning every underscore to the right when `d >= 0` (or every one to the left when `d < 0`) reaches exactly `|d| + U`. So the bound is tight and the formula is exact.

## Complexity

- **Time:** `O(n)` - one pass over the string.
- **Space:** `O(1)` - three counters.

## Edge cases

- All underscores: `n`, all in one direction.
- No underscores: `|L - R|`, which is zero for a perfectly balanced string like `"LR"`.
- `"L"`: one.
- `"LRR"`: one, since `R - L = 1`.
- `"___L"` with `d = -1`: all underscores go left, distance `4`.
- A single character string of any kind: one.
