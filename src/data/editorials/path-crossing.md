We walk on the integer plane from the origin, one unit at a time, following a string of N/S/E/W moves, and we must decide whether the walk ever stands on a point it has already visited. The path can be 10^4 steps long, so the constraint that matters is that we cannot re-walk the prefix at every step: comparing each new position against all earlier ones is quadratic. All we need is a set of coordinates seen so far, giving expected constant-time membership per step.

## Approach

- Keep the current coordinates `(i, j)`, starting at `(0, 0)`, and a hash set `vis` seeded with `(0, 0)` - the origin counts as visited before the first step.
- For each character, update the position: `N` decrements `i`, `S` increments `i`, `E` increments `j`, `W` decrements `j`.
- Check membership before inserting: if the new point is already in `vis`, the path crosses itself, return `true`.
- Otherwise insert it and continue.
- If the string ends without a repeat, return `false`.

```text
i = 0; j = 0
vis = {(0, 0)}
for c in path:
    if c == 'N': i -= 1
    elif c == 'S': i += 1
    elif c == 'E': j += 1
    else: j -= 1
    if (i, j) in vis: return true
    vis.add((i, j))
return false
```

After processing `t` characters, `vis` contains exactly the positions occupied at times `0..t`, and the check happens before insertion, so a repeat at time `t+1` is caught immediately. If the loop finishes, no position was ever occupied twice, so the path never crosses itself. A subtle point: on the integer grid with unit axis-aligned moves, two segments can only meet at a lattice point - a horizontal and a vertical unit segment would have to cross at a non-integer coordinate in their interiors, which is impossible when all endpoints are integers. So detecting repeated vertices really does detect every crossing, not just shared corners.

## Complexity

- **Time:** `O(n)` expected - one hash lookup and insert per step.
- **Space:** `O(n)` for the visited set, which can hold every position.

## Edge cases

- Returning to the origin is caught because the origin is seeded in the set.
- Immediate backtracking such as `"NS"` returns `true` on the second step.
- A single step (`"N"`) can never cross, so it returns `false`.
- A path that only moves in one direction never repeats a point.
- A closed loop such as `"NESW"` returns `true` on the step that closes it.
