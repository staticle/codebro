Seats are given as a grid of usable `.` and broken `#` cells, and students must be placed so that no two can see each other's answers. That forbids two students in the same row adjacent horizontally, and two students in consecutive rows on adjacent diagonals; a student directly in front or behind (same column, next row) is allowed. The grid is at most $8 \times 8$, so brute force over $2^{64}$ placements is hopeless - the small width is the constraint that matters, and it invites a bitmask DP.

## The key observation

Conflicts are local: a row only interacts with itself and the two neighboring rows. Once a row's placement is fixed, the future depends only on which seats remain usable in the next row, not on how the current row was filled.

## Approach

Encode each row's usable seats as a bitmask. A row placement `mask` is valid if it is a subset of the usable seats and has no two adjacent bits (`mask & (mask << 1) == 0`). For the next row, remove the seats diagonally adjacent to `mask`: clear `mask << 1` and `mask >> 1` from its usable mask. Memoize `dfs(available, row)` = the best total from this row onward; try every valid `mask`, take its population count plus the recursive result for the filtered next row, and maximize.

```text
dfs(available, row):
    best = 0
    for mask in 0 .. 2^n - 1:
        if mask is not a subset of available: continue
        if mask & (mask << 1): continue        # two students side by side
        cnt = popcount(mask)
        if row == last:
            best = max(best, cnt)
        else:
            nxt = usable[row+1]
            nxt &= ~(mask << 1)                 # block upper-left diagonals
            nxt &= ~(mask >> 1)                 # block upper-right diagonals
            best = max(best, cnt + dfs(nxt, row + 1))
    return best

answer = dfs(usable[0], 0)
```

Every valid seating is a sequence of row masks where each mask is a subset of the row's usable seats, has no horizontal neighbors, and avoids the diagonals of the previous mask - exactly the masks the recursion enumerates. Conversely, every enumerated sequence is a legal seating. The recursion considers all legal choices for the current row and keeps the best continuation, so by induction on the remaining rows `dfs` returns the maximum number of students from `row` onward given the filtered availability. Memoization is sound because the result depends only on those two arguments.

## Complexity

- **Time:** $O(m \cdot 4^n)$ in the worst case - $O(m \cdot 2^n)$ states, each trying up to $2^n$ masks; with $m, n \le 8$ that is small.
- **Space:** $O(m \cdot 2^n)$ for the memo table plus $O(m)$ recursion.

## Edge cases

- All seats broken: only mask 0 is valid, answer 0.
- A single row: the best is the maximum independent set of a path, at most `ceil(n/2)` students.
- A single column: no horizontal or diagonal conflict, every usable seat can be filled.
- Full grid: alternating row patterns such as `1010...` and `0101...` pack the most students.
- Checkerboard availability: filtering only removes actual conflicts, never a seat that could legally be used.
