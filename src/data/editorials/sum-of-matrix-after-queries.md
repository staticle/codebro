An `n x n` matrix starts filled with zeros, and each query overwrites one entire row or column with a value. After up to `5 * 10^4` queries we need the sum of all cells. The trap is to simulate: `n` can be `10^4`, so painting a row per query already costs `10^8` writes, and recomputing the sum afterwards adds another `n^2` pass. The useful structure is that a query does not add to cells, it *replaces* them - the final value of a cell is decided by the last query that covered it, and nothing earlier matters.

## The key observation

Read the queries backwards. Walking from the last query to the first, the first time a row index appears is exactly the last time that row was painted, so its cells that have not been covered by a later column query keep that value forever. Columns already seen in the reverse walk are precisely the ones covered later, so an unseen row contributes `val * (n - number of seen columns)` new cells. After that, earlier queries on the same row are irrelevant and can be skipped. The symmetric rule holds for columns.

## Approach

Keep two sets, `row` and `col`, of indices already handled in the reverse walk, plus a running `ans`. For each query `[t, i, v]` from the end:

- If `t == 0` and `i` is not in `row`, add `v * (n - |col|)` to `ans`, then insert `i` into `row`.
- If `t == 1` and `i` is not in `col`, add `v * (n - |row|)` to `ans`, then insert `i` into `col`.

Otherwise do nothing: every cell that query could have written has already been claimed by a later query.

```text
row = empty set, col = empty set, ans = 0
for (t, i, v) in reverse(queries):
    if t == 0 and i not in row:
        ans += v * (n - size(col))
        row.add(i)
    if t == 1 and i not in col:
        ans += v * (n - size(row))
        col.add(i)
return ans
```

Invariant: after processing a suffix of the queries, every cell whose final value is determined by that suffix has been counted exactly once in `ans`, with its final value; cells still undetermined lie in rows and columns not yet in the sets. When an unseen row is processed, the only cells it can still decide are those in unseen columns, and there are `n - |col|` of them, all receiving `v`. Marking the row prevents double counting. At the end every cell has been counted exactly once, so `ans` is the matrix sum.

## Complexity

- **Time:** `O(q)` - one pass over the queries with `O(1)` set operations each.
- **Space:** `O(min(q, n))` for the two sets, i.e. `O(n)` worst case.

## Edge cases

- Repeated queries on the same row or column: only the last one contributes.
- `val == 0`: the contribution is zero but the index must still be marked as seen.
- Every row and column painted: later contributions shrink to zero once both sets are full.
- The total can reach `n^2 * 10^5 = 10^13`, which needs 64-bit arithmetic (still exact in a JavaScript number, below `2^53`).
