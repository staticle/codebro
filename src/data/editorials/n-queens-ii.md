Count the ways to place `n` non-attacking queens on an `n x n` board. Queens attack along rows, columns and both diagonals, so a valid placement has exactly one queen per row and per column. With $n \le 9$ the space of all placements is at most $9! \approx 362{,}880$ even without pruning, which is why plain backtracking is the intended solution. The naive trap is checking each candidate cell against every previously placed queen, or enumerating all subsets of $n$ cells - the board is tiny, but the attack check can be made $O(1)$ with three boolean arrays.

## Approach

Place the queens row by row, `i` from 0 to `n-1`; one queen per row is enough because no valid solution can have two in a row.

For each column `j` in the row, the cell is attacked iff any of these is already occupied:

- `cols[j]` - another queen in the same column;
- `dg[i + j]` - another queen on the same main diagonal (constant `i + j`);
- `udg[i - j + n]` - another queen on the same anti-diagonal (constant `i - j`, offset by `n` to stay non-negative).

If free, mark all three, recurse to row `i+1`, then unmark. Reaching `i == n` means every row holds a queen and none attacks another, so increment the answer.

```text
ans = 0
dfs(i):
    if i == n:
        ans += 1
        return
    for j in 0..n-1:
        a, b = i + j, i - j + n
        if cols[j] or dg[a] or udg[b]: continue
        cols[j] = dg[a] = udg[b] = true
        dfs(i+1)
        cols[j] = dg[a] = udg[b] = false
dfs(0)
return ans
```

Two queens attack each other exactly when they share a row, column or diagonal. Rows cannot collide because the recursion places one queen per row. For two queens at `(i1, j1)` and `(i2, j2)`, sharing a main diagonal is equivalent to `i1 + j1 == i2 + j2` and sharing an anti-diagonal to `i1 - j1 == i2 - j2`, so the three arrays detect every possible attack. The recursion tries every column for every row and prunes only branches that are already invalid, so every valid placement corresponds to exactly one path to a leaf and the count is exact.

## Complexity

- **Time:** $O(n!)$ in the worst case - at most $n$ choices for the first row, $n-1$ effective for the next, and so on - small for $n \le 9$; pruning cuts it further.
- **Space:** $O(n)$ - three arrays of size at most $2n$ and recursion depth `n`.

## Edge cases

- `n = 1`: one solution.
- `n = 2` or `n = 3`: zero solutions.
- `n = 4`: two solutions.
- `n = 9`: the largest input, 352 solutions.
- The `+ n` offset on `i - j` keeps the anti-diagonal index non-negative for every cell.
