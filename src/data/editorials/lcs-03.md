A grid of digits `0`-`5`: `0` is a corridor, every other digit is a themed space, and equal digits connected up, down, left or right form one space. Everything outside the grid is corridor. Return the largest area of a themed space with no cell directly adjacent to a corridor, or 0 if none exists. With up to 500x500 cells, the intended pass is near-linear. The naive trap is a flood fill that only looks for `0` neighbours inside the grid: a themed cell on the border is adjacent to the corridor outside, so border-touching regions must be excluded too, and a region can also be disqualified through an interior corridor it touches.

## The key observation

Every corridor cell and every border cell belongs to the same "corridor side". A themed space is valid exactly when its component never merges with that side.

## Approach

Union-find over `m * n` cells plus one sentinel node `m * n` standing for the corridor and the outside world. Each node starts as its own parent with size 1. For every cell `(i, j)`: if it is on the border or is `0`, union it with the sentinel; otherwise, for each of the four neighbours, union when the neighbour is `0` or has the same digit, adding the sizes. At the end, take the maximum size over cells whose root differs from the sentinel's root, defaulting to 0.

```text
parent[i] = i, size[i] = 1 for every node
find(x): path-compress

for each cell (i, j):
    if border(i, j) or grid[i][j] == '0':
        union(i*n + j, m*n)
    else:
        for each 4-neighbour (x, y):
            if (grid[x][y] == '0' or grid[x][y] == grid[i][j]) and find(x*n+y) != find(i*n+j):
                size[find(x*n+y)] += size[find(i*n+j)]
                parent[find(i*n+j)] = find(x*n+y)

answer = max(size[i*n+j] for cells whose find != find(m*n), default 0)
```

Invariant: after the scan, two cells share a root exactly when they are connected by a chain of equal-digit adjacencies or corridor cells. Every maximal themed region is one component, because each equal-digit edge is unioned when its later cell is processed. A region joins the sentinel exactly when one of its cells is a border cell or is adjacent to a `0`, since unions between different nonzero digits never happen - so the sentinel's component is precisely the disqualified cells. Hence a cell is valid iff its root is not the sentinel's, and each component root holds the component's full area (non-root cells may hold stale sizes, but the root is itself one of the cells, so the maximum is unaffected).

## Complexity

- **Time:** `O(mn * alpha(mn))` - every cell and edge is handled once, effectively linear.
- **Space:** `O(mn)` - parent and size arrays.

## Edge cases

- All corridors: only the sentinel exists, so the answer is 0.
- A single themed cell: it lies on the border, so it is disqualified and the answer is 0.
- A themed region enclosed by other themes rather than by corridor is valid and counts.
- A corridor that only touches a region diagonally does not disqualify it - adjacency is four-directional.
- An interior themed region touching a `0` cell is merged into the sentinel and excluded.
- Returns 0 when every themed space touches a corridor.
