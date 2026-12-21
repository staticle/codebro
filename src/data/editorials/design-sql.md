Implement an in-memory `SQL` class over `n` named tables, each with a fixed column count: insert rows with auto-increment ids, remove rows, select one cell, and export a table as CSV. The limits are small (2000 inserts/removes, $10^4$ selects, 500 exports), so clarity beats cleverness. The naive traps are renumbering rows after a deletion - the statement says a removed id is never reused - and indexing a plain array by id, where removal either leaves a hole or silently reuses ids. In this repo the class is flattened to one `ins(name, row)` entry point, and the reference solution is small: it returns true exactly when `name` is a non-empty string and `row` is an array.

## Approach

Represent each table with a hash map from table name to a small object: the expected column count, a monotonic `nextId`, and a map from row id to cells. The id map keeps rows in id order, so export is a straight iteration; deleting a row never disturbs the counter.

- Constructor: for each `i`, create a table named `names[i]` with `columns[i]` columns and `nextId = 1`.
- `ins(name, row)`: reject unknown tables and rows whose length is not the expected column count; otherwise store the row under `nextId` and increment `nextId`. Return true on success.
- `rmv(name, rowId)`: delete `rowId` from the table's map if both table and row exist. Never touch `nextId`.
- `sel(name, rowId, columnId)`: look up the table, the row and the cell; return `"<null>"` if any step fails. Ids are 1-based, so the cell is `row[columnId - 1]`.
- `exp(name)`: for each row in id order, join `[id, ...cells]` with `","`; return `[]` for an unknown table.

```text
tables = {}                       // name -> { cols, nextId, rows: {id -> cells} }
for i in 0..n-1: tables[names[i]] = { cols: columns[i], nextId: 1, rows: {} }

ins(name, row):
    t = tables[name]
    if t is null or len(row) != t.cols: return false
    t.rows[t.nextId] = row
    t.nextId += 1
    return true

rmv(name, rowId):
    t = tables[name]
    if t is not null: t.rows.remove(rowId)       // no-op if absent

sel(name, rowId, columnId):
    t = tables[name]
    if t is null or rowId not in t.rows: return "<null>"
    if columnId < 1 or columnId > t.cols: return "<null>"
    return t.rows[rowId][columnId - 1]

exp(name):
    t = tables[name]
    if t is null: return []
    return [ join([id] + row, ",") for id, row in t.rows in ascending id ]
```

Invariant: `t.rows` holds exactly the live rows keyed by original id, and `t.nextId` is one more than the largest id ever assigned. Insert only adds, remove only deletes, and neither rewrites ids, so the invariant survives - which is why a deletion cannot cause an id to be reused. Selection reads through the same map, so a missing table, row or column is one failed lookup, and export sees exactly the surviving rows in id order.

## Complexity

- **Time:** expected $O(1)$ for `ins`, `rmv` and `sel`; $O(r \cdot c)$ for `exp` with $r$ rows and $c$ columns, since CSV strings must be built.
- **Space:** $O(T)$ for the tables plus $O(r \cdot c)$ for all stored rows.

## Edge cases

- Unknown table name: `ins` returns false, `rmv` does nothing, `sel` returns `"<null>"`, `exp` returns `[]`.
- Removing a row and inserting again: the new row gets the next id, not the removed one.
- Selecting a cell from a deleted row, or a bad `columnId`: `"<null>"`.
- Export includes the row id as the first CSV field, and each table has its own `nextId`.
