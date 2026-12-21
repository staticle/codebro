A box is shown as an `m x n` grid of stones `#`, fixed obstacles `*`, and empty cells `.`. It is rotated 90 degrees clockwise, and then stones fall downward under gravity until they hit an obstacle, another stone, or the floor. Obstacles do not move, and the rotation's inertia does not give stones horizontal motion. The returned grid is `n x m`. With dimensions up to 500, rotating and then repeatedly dropping every stone could take cubic time. The key is to rotate once with an exact index mapping and then settle each resulting column in a single linear scan.

## Approach

The clockwise rotation maps original cell `(i, j)` to `(j, m - 1 - i)`: the first original row becomes the last column of the result, read bottom to top. After that, gravity acts independently in each column of the rotated grid.

For each column, scan from bottom to top with a deque of empty row indices. An obstacle means stones cannot pass it, so clear the deque. An empty cell is a possible landing spot, so push its index. A stone takes the lowest available empty spot below it, which is the front of the deque; the stone's old cell becomes empty and is itself pushed as a new landing spot for stones above. The deque is ordered bottom to top because indices are pushed in decreasing row order and popped from the front.

```text
m = number of rows in boxGrid
n = number of columns in boxGrid
answer = n x m grid

for i in 0 .. m-1:
    for j in 0 .. n-1:
        answer[j][m - 1 - i] = boxGrid[i][j]

for j in 0 .. m-1:
    empty = empty deque
    for i in n-1 .. 0:
        if answer[i][j] == '*':
            empty.clear()
        else if answer[i][j] == '.':
            empty.push_back(i)
        else if empty is not empty:
            destination = empty.pop_front()
            answer[destination][j] = '#'
            answer[i][j] = '.'
            empty.push_back(i)

return answer
```

The rotation loop is a bijection on cells, so it produces exactly the clockwise rotation. Within one column, obstacles split the column into independent segments. Scanning a segment from the bottom up, the deque contains exactly the empty cells below the current position, in bottom-to-top order. A stone placed at the front therefore lands as low as possible without crossing an obstacle or another stone, and pushing its old position preserves the same invariant for the next stone above. This is exactly the result of gravity, so the final grid is correct.

## Complexity

- **Time:** `O(mn)` - every cell is rotated once and visited once during the column scans; deque operations are constant time.
- **Space:** `O(mn)` for the required output grid, plus `O(max(m, n))` for a deque in the worst case.

## Edge cases

- A single row or single column: the index mapping still produces the correct shape, and gravity runs along the only available direction.
- No stones: the rotation is returned with every cell unchanged except for its new orientation.
- All stones: each column packs them against the floor, preserving their relative order.
- An obstacle directly below a stone: the stone stops on top of it.
- Empty cells above a stone: only empty cells below matter for where it lands.
- A stone already resting on another stone or the floor: it stays in place, and its old position becomes available for stones above.
