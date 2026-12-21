You are given a grid of characters and a word, and must decide whether the word can be traced through the grid by moving between horizontally or vertically adjacent cells, using each cell at most once.

The naive trap is to forget the "at most once" rule and let the path bounce back over a cell it already used - that happily accepts `ABCB` on a board with a single `B` - or to assume the word starts at a fixed cell, or that the path is a straight line. A greedy walk also fails: the right letter may be reachable by several routes and only one of them leads to the rest of the word.

## Approach

Try every cell as a starting point and use depth-first search that carries the index `k` of the next character:

- `dfs(i, j, k)`:
- If `k == len(word) - 1`, return whether `board[i][j] == word[k]` - this is the last character, nothing more to match.
- If `board[i][j] != word[k]`, return false.
- Otherwise this cell is part of the path: remember its character and overwrite it with a sentinel (`"0"`, which is not in the input alphabet) to mark it used.
- Recurse into the four orthogonal neighbours that are inside the grid and not marked, with `k + 1`.
- Restore the cell's character and return whether any neighbour succeeded.

```text
dfs(i, j, k):
    if k == len(word) - 1:
        return board[i][j] == word[k]
    if board[i][j] != word[k]:
        return false
    c = board[i][j]
    board[i][j] = "0"
    for each neighbour (x, y) of (i, j) inside the grid and board[x][y] != "0":
        if dfs(x, y, k + 1):
            board[i][j] = c
            return true
    board[i][j] = c
    return false

return any dfs(i, j, 0) for every cell
```

Correctness: the DFS at `(i, j, k)` returns true exactly when `word[k:]` can be spelled starting at `(i, j)` using cells not already on the current path. The base case is the last character; the recursive case tries every legal next cell, and the sentinel enforces the no-reuse rule along the path. Restoring the character after each branch means different starting paths see the original board. Since any valid occurrence has some first cell, trying all starts is complete.

## Complexity

- **Time:** `O(m * n * 3^L)` where `L = len(word)` - from each of the `m * n` starts, the first step has at most four choices and every later step at most three (it cannot return to the cell it came from).
- **Space:** `O(L)` recursion depth, plus the in-place marking, which mutates and restores the board.

## Edge cases

- `word` longer than the number of cells - impossible, the search fails.
- A single-character word - true iff that character appears.
- `1 x 1` board.
- Repeated letters in the board or the word - handled by the used-cell marking, not by letter counting.
- Upper- and lower-case letters are distinct, as in the input alphabet.
