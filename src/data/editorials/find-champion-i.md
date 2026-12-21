There are `n` teams and an `n x n` boolean matrix where `grid[i][j] = 1` means team `i` is stronger than team `j`; otherwise `j` is stronger than `i`. The champion is the team with no stronger team. The input is transitive: if `a` beats `b` and `b` beats `c`, then `a` beats `c`. With $n \le 100$ even an $O(n^2)$ scan is fast; the naive trap is to over-engineer with reachability or sorting when the matrix already gives the answer directly.

## The key observation

A champion must beat every other team directly: if `grid[i][j] = 0` for some `j != i`, then `j` is stronger than `i` and `i` is not champion. Conversely, if `grid[i][j] = 1` for every `j != i`, no team is stronger than `i`, so `i` is champion. Transitivity guarantees such a team exists and is unique (the tournament is a total order), so the first row that is all ones off the diagonal is the answer.

## Approach

Check each row in order. For row `i`, verify that every off-diagonal entry is 1; the diagonal is 0 by definition and must be skipped. Return the first index that passes.

```text
findChampion(grid):
    n = length(grid)
    for i in 0..n-1:
        ok = true
        for j in 0..n-1:
            if i != j and grid[i][j] != 1:
                ok = false
        if ok:
            return i
```

Correctness follows from the characterization above: a row with all off-diagonal ones is exactly a team nobody beats, and every champion must have such a row. Uniqueness from the constraints means returning the first match is safe; there is nothing else to compare.

## Complexity

- **Time:** $O(n^2)$ - each row may scan all columns.
- **Space:** $O(1)$ extra beyond the input.

## Edge cases

- `n = 2`: one of the two rows is all ones off the diagonal.
- Champion is team 0 or team `n - 1`: order does not matter, the scan finds it.
- The diagonal: `grid[i][i] = 0` and must be ignored, otherwise no row would pass.
- Exactly one team is champion by transitivity, so no tie-breaking is needed.
