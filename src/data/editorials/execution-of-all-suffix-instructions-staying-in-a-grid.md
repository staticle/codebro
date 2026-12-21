A robot starts at `startPos` in an `n x n` grid and reads a string `s` of moves. For each index `i`, `answer[i]` counts how many instructions the robot can execute if it begins at `s[i]` and stops when the next move would leave the grid or the string ends. Both `n` and `m = s.length` are at most 500, so there are at most 500 suffixes. The naive trap is to reuse one running simulation across suffixes: that is wrong because each suffix restarts at `startPos`, and the answers are not monotone - in the first example they go `[1,5,4,3,1,0]`, rising before falling.

## Approach

The reference simply simulates every suffix independently. For a fixed start `i`, keep a position initialized to `startPos` and walk `j = i, i+1, ...`, applying `s[j]` through a direction map. If the new cell is inside the grid, commit the move and increment the count; otherwise stop. Store the count in `answer[i]`.

```text
moves = {L: (0,-1), R: (0,1), U: (-1,0), D: (1,0)}
for i in 0..m-1:
    r, c = startPos
    count = 0
    for j in i..m-1:
        dr, dc = moves[s[j]]
        if 0 <= r + dr < n and 0 <= c + dc < n:
            r += dr
            c += dc
            count += 1
        else:
            break
    answer[i] = count
return answer
```

The simulation follows the specification exactly: it stops at the first instruction that would leave the grid, or when the suffix is exhausted. Since it commits only legal moves, the final position is always inside the grid and the counter equals the number of executed instructions. Nothing is shared between suffixes, so each entry is computed independently.

## Complexity

- **Time:** `O(m^2)` - the suffix starting at `i` costs at most `m - i` steps, so at most `m(m+1)/2 <= 125,250` steps for `m = 500`.
- **Space:** `O(1)` besides the `O(m)` output.

## Edge cases

- `n = 1`: every move leaves the grid, so the answer is all zeros.
- The last suffix has at most one executable instruction.
- Starting in a corner restricts two directions immediately.
- A robot that never leaves the grid counts the whole suffix.
