A robot starts at `(0, 0)` and executes a string of unit moves `U`, `D`, `L`, `R`; decide whether it is back at the origin at the end. Facing direction is explicitly irrelevant and every move has the same magnitude, so the only state that matters is the accumulated displacement. The naive traps are to model a heading and rotate before each move - that is a different robot - or to store the whole visited path when only the final point is asked. With up to `2 * 10^4` moves, one pass with two counters is enough.

## Approach

- Keep `x = 0`, `y = 0`.
- For each character: `U` increments `y`, `D` decrements `y`, `L` decrements `x`, `R` increments `x`.
- Return `x == 0 and y == 0`.

```text
x = 0
y = 0
for move in moves:
    if move == 'U': y += 1
    else if move == 'D': y -= 1
    else if move == 'L': x -= 1
    else: x += 1          // 'R'
return x == 0 and y == 0
```

After processing `t` moves, `(x, y)` is the sum of the unit vectors `(0,1)`, `(0,-1)`, `(-1,0)`, `(1,0)` for the first `t` characters - true initially at `(0,0)` and is preserved by each update. At the end it is the robot's final position, since moves commute and their order does not affect the sum. The robot is at the origin exactly when both coordinates are zero, which is what is returned. Equivalently, the answer is `count(U) == count(D) and count(L) == count(R)`; the coordinate version evaluates both balances at once, and the path in between is irrelevant to the question.

## Complexity

- **Time:** `O(n)` - one pass over the move string.
- **Space:** `O(1)` - two counters.

## Edge cases

- Odd length: always false, since vertical and horizontal moves each need pairs; the counters reveal it.
- `"UD"` and `"LR"`: true.
- `"LL"`: false.
- `"UUUDDD"`: true - only the totals matter, not the interleaving.
- `"RLUURDDDLU"`: true; the path wanders but the displacement cancels.
- Single move: false.
