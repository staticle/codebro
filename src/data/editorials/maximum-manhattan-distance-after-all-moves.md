A string of `'U'`, `'D'`, `'L'`, `'R'` and wildcards `'_'` describes moves on a plane, where each `'_'` can independently become any of the four directions. Starting at the origin, maximize the final Manhattan distance. The string can be `10^5` long, so the trap is simulating assignments — there are `4^z` of them — or running a DP over positions; the two axes actually decouple completely.

## The key observation

Manhattan distance is `|x| + |y|`, separable per axis. The fixed moves determine the net displacements `x` and `y`. Each wildcard moves one coordinate by exactly 1, which changes that coordinate's absolute value by at most 1 — and by exactly 1 when it is aligned with the sign of that axis, or when the axis sits at 0, which absorbs any sign. So every wildcard contributes a full 1, and the answer is `|x| + |y| + z`, where `z` is the number of wildcards.

## Approach

One pass: track the signed net `x` from U/D, the signed net `y` from L/R, and count wildcards as `z`. Return `|x| + |y| + z`.

```text
x = y = z = 0
for c in moves:
    if c == 'U': x -= 1
    elif c == 'D': x += 1
    elif c == 'L': y -= 1
    elif c == 'R': y += 1
    else: z += 1
return abs(x) + abs(y) + z
```

Correctness: for the upper bound, assigning `t` wildcards to the x-axis and `z - t` to the y-axis changes the distance by at most `t + (z - t) = z`, because each wildcard shifts one coordinate by 1 and moves its absolute value by at most 1; no distance can exceed `|x| + |y| + z`. For achievability, assign each wildcard to an axis whose displacement shares its sign, or to a zero axis; each such wildcard moves that coordinate away from 0 by exactly 1, attaining the bound. The sign convention for U and D is irrelevant because only absolute values are used.

## Complexity

- **Time:** `O(|moves|)` — one pass over the string.
- **Space:** `O(1)`.

## Edge cases

- No wildcards: the answer is the pure `|netX| + |netY|` of the fixed moves, e.g. `"U_R"` gives 2 plus one wildcard elsewhere.
- All wildcards: `x = y = 0`, so the answer is `z`.
- Opposing fixed moves cancel: `"UD_"` gives `0 + 0 + 1 = 1`.
- The result is bounded by `|moves|`, since each character contributes at most 1.
- Length 1: a single character gives 1, whether fixed or a wildcard.
