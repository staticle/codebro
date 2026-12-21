`heights` is terrain, and `volume` units of water are poured one at a time at index `k`. A unit flows left or right over equal or lower columns, prefers left whenever it can eventually fall there, otherwise right, otherwise it stays; a column's level is terrain plus water already in it. With `n <= 100` and `volume <= 2000`, the naive traps are moving to the first lower neighbor instead of the eventual lowest point, choosing the side with the larger drop (left has priority), and ignoring water already piled up when comparing levels.

## Approach

- Repeat `volume` times; for each unit try direction -1 (left) first, then +1 (right).
- Walk from `i = k` in direction `d` while the next index is in bounds and `heights[i + d] <= heights[i]`.
- Track `j`, initially `k`, and set `j = i + d` whenever the next column is strictly lower than the current one.
- If the walk ends with `j != k`, the droplet settles at `j`: increment `heights[j]` and stop trying directions.
- If neither direction produced `j != k`, increment `heights[k]`.
- Return `heights`.

```text
repeat volume times:
    placed = false
    for d in (-1, +1):
        i = k
        j = k
        while i + d in bounds and heights[i + d] <= heights[i]:
            if heights[i + d] < heights[i]: j = i + d
            i += d
        if j != k:
            heights[j] += 1
            placed = true
            break
    if not placed:
        heights[k] += 1
return heights
```

For one droplet, moving in direction `d` is possible exactly through a maximal non-increasing run: each step must go to an equal or lower level, and the walk stops at the first higher column. Within such a run the last strictly lower position is the lowest level reachable in that direction, so the droplet settles there - it cannot fall further. The rule prefers left whenever such a position exists, then right, then the origin, which is exactly the loop order. Each iteration adds exactly one unit at a valid resting place, so after `volume` iterations the array is the correct water configuration.

## Complexity

- **Time:** `O(volume * n)` - each unit scans at most both directions across the array.
- **Space:** `O(1)` extra - `heights` is updated in place.

## Edge cases

- `volume = 0`: unchanged.
- `k` at either end: the outward direction is immediately out of bounds.
- Flat terrain: neither walk finds a strict descent, so water stacks at `k`.
- `[3,1,3]`, `k = 1`, `volume = 5`: the center fills to 3, then every column rises together to `[4,4,4]`.
- `[1,2,3,4]`, `k = 2`, `volume = 2`: both units flow left, giving `[2,3,3,4]`.
- Equal-height plateaus: the walk crosses them to find a later descent.
