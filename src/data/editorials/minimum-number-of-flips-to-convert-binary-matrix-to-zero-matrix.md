Given an `m x n` binary matrix with `m, n <= 3`, one move picks a cell and flips it together with its in-bounds edge-neighbors. Return the minimum number of moves that turns the matrix all zero, or `-1` if that is impossible. The naive trap is a greedy sweep such as "flip every 1 in the top row, then fix the next row" - it is not justified on this board and can leave cells stuck or use more moves than necessary. Because at most nine cells exist, the whole matrix is one of at most `2^9 = 512` states, so the honest solution is a shortest-path search over states rather than a heuristic.

## Approach

1. Encode the matrix as an integer bitmask: bit `i * n + j` is cell `(i, j)`.
2. Start a BFS from the initial mask, with a visited set containing it and distance `0`.
3. Pop each state. If it is `0`, return the current distance - BFS reaches states in non-decreasing move count.
4. Otherwise, for every cell `(i, j)`, build the next state by XOR-ing the bits of `(i, j)` and all in-bounds orthogonal neighbors (a flip is a toggle).
5. Enqueue each next state that has not been seen; when a level is exhausted, increment the distance.
6. If the queue empties without reaching `0`, return `-1`.

```text
state = bitmask of the initial matrix
q = [state], seen = {state}, dist = 0
while q not empty:
    for each state in the current level:
        if state == 0: return dist
        for each cell (i, j):
            nxt = state
            for each (x, y) in {(i,j), (i-1,j), (i+1,j), (i,j-1), (i,j+1)}:
                if in bounds:
                    nxt = nxt XOR (1 << (x * n + y))
            if nxt not in seen:
                seen.add(nxt)
                q.push(nxt)
    dist += 1
return -1
```

The state is a complete description of the matrix, and one BFS edge is exactly one legal move. A move is its own inverse - flipping the same cell set twice restores the state - so the state graph is undirected, and BFS computes the true shortest sequence, not merely some sequence. The visited set is safe because the first time a state is reached is via a shortest path; revisiting it later can only cost more moves. If BFS exhausts every reachable state without seeing `0`, then no sequence of moves produces the zero matrix, so `-1` is correct.

## Complexity

- **Time:** `O(2^(mn) * mn)` - at most 512 states, each expanding `mn <= 9` cells with at most 5 toggles per move.
- **Space:** `O(2^(mn))` for the queue and visited set, at most a few hundred entries.

## Edge cases

- Already a zero matrix: BFS returns `0` immediately.
- A single cell: `[[0]]` gives `0`, `[[1]]` gives `1`.
- Unreachable boards return `-1`, for example `[[1,0,0],[1,0,0]]`.
- One row or one column: neighbor bounds simply drop the missing directions; the search handles it without special cases.
- Flipping a cell twice cancels, and the visited set means BFS never wastes moves on such detours.
- The largest board is `3 x 3`, where the full state space is only 512 masks, so no optimization beyond BFS is needed.
- Different move orders reaching the same state are merged, since only the state matters.
