On a fixed 8x8 board, black queens and one white king are placed. Return the queens that can attack the king directly - same row, column, or diagonal, with no other queen in between. There can be up to 63 queens, so the naive trap is checking every queen against the king and then scanning the board between them for blockers: an `O(q^2)` pairing that is also easy to get wrong, since a queen behind another queen does not attack.

## Approach

Blocking means only the nearest queen on each of the eight directions from the king matters. Store the queens in a set (or an 8x8 boolean board). For each direction `(dx, dy)` with `dx, dy` in `{-1, 0, 1}` except `(0, 0)`, walk one square at a time from the king while inside the board: if the square holds a queen, record it and stop that ray; otherwise continue. Every recorded queen is distinct because the rays are disjoint.

```text
board = set of queen coordinates
ans = []
for dx in -1..1:
    for dy in -1..1:
        if dx == 0 and dy == 0: continue
        x, y = king[0] + dx, king[1] + dy
        while 0 <= x < 8 and 0 <= y < 8:
            if (x, y) in board:
                ans.append([x, y])
                break
            x += dx
            y += dy
return ans
```

A queen attacks the king exactly when it lies on one of the eight rays and no queen lies strictly between: the nearest queen on a ray is the only possible attacker there. The walk visits each ray in order of increasing distance and stops at the first queen, so it records exactly that nearest one; if the ray ends without a queen, there is no attacker in that direction. Rays share no squares, so each attacker is recorded once, and every recorded square is a queen with a clear line to the king.

## Complexity

- **Time:** `O(q + 8·8)` = `O(q)` - build the set, then at most 64 ray steps on a fixed board.
- **Space:** `O(q)` for the set, or `O(1)` with a 64-cell boolean board.

## Edge cases

- King in a corner: some rays have no squares.
- Adjacent queen: found on the first step.
- Several queens on one ray: only the nearest is returned.
- Queens on diagonals and on rows or columns: all eight directions are covered by the same loop.
- No attackers: empty list.
- Output order is arbitrary, so the direction order is fine.
