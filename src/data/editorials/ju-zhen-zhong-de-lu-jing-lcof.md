Given a character matrix and a word, decide whether the word can be read along a path of edge-adjacent cells (up, down, left, right), where no cell is used twice. The naive trap is a greedy walk, and a subtler one is forgetting to undo the visited mark after a failed branch: later starting points then inherit stale marks and valid words are reported missing.

## Approach

Depth-first search with backtracking from every cell. `dfs(i, j, k)` asks whether `word[k..]` can be matched starting at `(i, j)`:

1. If `k == len(word)`, every character matched: return `true`.
2. If `(i, j)` is outside the board or `board[i][j] != word[k]`, return `false`.
3. Mark the cell as used by overwriting it with a sentinel (e.g. a space), recurse into the four neighbours with `k + 1`, then restore the original character.
4. Return `true` if any neighbour succeeded.

```text
dfs(i, j, k):
    if k == len(word): return true
    if i, j out of bounds or board[i][j] != word[k]: return false
    saved = board[i][j]
    board[i][j] = ' '            # sentinel, never equals a letter
    found = any of dfs(i-1, j, k+1), dfs(i+1, j, k+1),
                  dfs(i, j-1, k+1), dfs(i, j+1, k+1)
    board[i][j] = saved
    return found

return any dfs(i, j, 0) for every cell (i, j)
```

The board itself is the visited set: a marked cell holds the sentinel and the mismatch test in step 2 rejects it, so a path cannot revisit a cell. Marks exist only along the current recursion stack - each call restores its cell before returning - so sibling branches and later starting points see the original board.

If `dfs` returns `true`, the successful calls form a chain of distinct, adjacent cells whose characters matched `word` in order. Conversely, if a valid path exists and starts at `(i, j)`, the search from `(i, j)` explores it by induction on the remaining length: the next path cell is never marked, because the only marks are on the current path prefix, which the path does not revisit. So the search finds it.

## Complexity

- **Time:** `O(m * n * 4^L)` as a loose bound, more tightly `O(m * n * 3^(L-1))` per start: the first step has 4 choices, every later step at most 3 (it cannot return to the cell it came from), with `L = len(word)`.
- **Space:** `O(L)` recursion depth; the board is modified in place.

## Edge cases

- `len(word) > m * n`: impossible; the search returns `false` (an early length check can skip it entirely).
- `word` of length 1: any matching cell gives `true`.
- Repeated letters in `word` (e.g. `"abcb"`) are handled because the mark blocks reusing the cell, not the letter.
- Case sensitivity matters: `'A' != 'a'`.
- A word with no matching first character: no start cell recurses.
