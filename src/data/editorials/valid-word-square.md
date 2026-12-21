Given `words`, decide whether it forms a word square: for every $k$ with $0 \le k < \max(\text{rows}, \text{cols})$, row $k$ and column $k$ must read the same string. The rows do not have to be equal length, and the grid does not have to be square - both are common traps. A second trap is checking only one direction, for example comparing each row against a column built from full rows, which silently accepts ragged shapes that are not symmetric.

## Approach

Visit every cell $(i, j)$ that exists, i.e. $j < \text{len}(words[i])$, and require three things:

- row $j$ exists ($j < m$, where $m$ is the number of rows);
- row $j$ is long enough ($i < \text{len}(words[j])$);
- the transposed cell holds the same character, $words[j][i] = words[i][j]$.

If every existing cell passes, the input is a valid word square; otherwise return false.

Checking all cells makes the set of cells exactly symmetric under transposition, and the values match on every transposed pair. That is precisely "row $k$ equals column $k$ for all $k$": the $j$-th character of row $k$ exists iff the $j$-th entry of column $k$ exists, and they are equal. Short rows and short columns are both caught - short columns by $i \ge \text{len}(words[j])$, long rows by $j \ge m$.

```text
m = len(words)
for i from 0 to m - 1:
    for j from 0 to len(words[i]) - 1:
        if j >= m: return false                    # there is no row j
        if i >= len(words[j]): return false         # column j is too short
        if words[i][j] != words[j][i]: return false # transposed cells differ
return true
```

The loop returns false on the first violation. Note that the transposed cell is itself an existing cell later in the scan, so one pass over all cells checks both directions of every pair.

## Complexity

- **Time:** $O(\sum_i \text{len}(words[i]))$ - each cell is visited once, at most $500 \times 500$.
- **Space:** $O(1)$ - no grid is built.

## Edge cases

- `["a"]`: true; the single row and column both read `"a"`.
- `["abcd","bnrt","crm","dt"]`: true even though the last row is shorter than the others.
- A row longer than the number of rows: `j >= m` fires.
- A column longer than its row: `i >= len(words[j])` fires.
- `["ball","area","read","lady"]`: false, row 2 reads `"read"` while column 2 reads `"lead"`.
- Rows of different lengths are fine as long as the shape is symmetric.
