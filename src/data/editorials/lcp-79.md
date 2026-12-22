A grid of lowercase letters up to 100 by 100, and a target word `mantra` up to length 100. The extractor starts at `[0,0]`; each move to an adjacent cell costs one operation and each extracted letter costs one more. Letters must come out in the word's order, several letters may be extracted from the same cell, and the answer is the minimum total operations or `-1`. The trap is greedily walking to the nearest occurrence of the next letter: that choice can strand a later letter, so the search must consider all positions simultaneously.

## Approach

Run a BFS over states `(i, j, k)`: the extractor is at `(i, j)` and `k` letters of the mantra have been extracted. From a state, if the current cell's letter equals `mantra[k]`, the only useful action is to extract, going to `(i, j, k+1)` at cost one; otherwise move to one of the four neighbours at cost one. A visited array of size `m x n x (len + 1)` prunes repeated states, and the first time a state with `k == len` is reached, the BFS level is the answer.

```text
queue = [(0, 0, 0)]
visited = {(0, 0, 0)}
ops = 0
while queue is not empty:
    for each state (i, j, k) in the current level:
        if k == len(mantra): return ops
        if matrix[i][j] == mantra[k]:
            if (i, j, k + 1) not visited:
                visited.add((i, j, k + 1)); enqueue it
        else:
            for (x, y) in the four neighbours inside the grid:
                if (x, y, k) not visited:
                    visited.add((x, y, k)); enqueue it
    ops += 1
return -1
```

Extracting instead of moving when the letter matches is safe: a plan that leaves without extracting must come back to this cell to get the letter, so extracting now is never worse - same position, one operation, more progress. Every operation changes the state by exactly one edge, so BFS levels are operation counts, and because the state records position and progress, nothing relevant is forgotten. If the queue empties, no sequence extracts the mantra and the answer is `-1`.

## Complexity

- **Time:** $O(m \cdot n \cdot L)$ - each state is expanded once with at most five transitions.
- **Space:** $O(m \cdot n \cdot L)$ for the visited set and the queue.

## Edge cases

- A mantra letter absent from the grid: the BFS exhausts and returns `-1`.
- The first letter is not at `[0,0]`: the extractor must move first.
- Repeated letters: extracting several times from one cell is common (as in the `speed` example).
- A 1x1 grid: the only possible mantra is a repetition of that letter.
- Longer mantras than the number of matching cells: `-1`.
