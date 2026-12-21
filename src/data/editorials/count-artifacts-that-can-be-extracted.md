An `n x n` grid hides rectangular artifacts, each given by its top-left and bottom-right corners, and `dig` lists the cells excavated; count the artifacts whose every cell was excavated. The grid can be 1000 x 1000, with up to 10^5 artifacts and digs, artifacts never overlap, and - the key constraint - each artifact covers at most 4 cells. The naive trap is to count an artifact as soon as one of its cells is dug, which overcounts multi-cell artifacts, or to build and paint the whole grid when a set of coordinates is enough.

## The key observation

Because every artifact covers at most 4 cells, "is this artifact fully uncovered?" is a tiny check: test each cell of its rectangle for membership in the set of dug coordinates. No grid, no per-cell state, no per-artifact counters are needed.

## Approach

- Insert every dug cell `(r, c)` into a hash set.
- For each artifact `[r1, c1, r2, c2]`, iterate over its rectangle and check that every `(r, c)` is in the set.
- Count the artifacts for which all cells pass.

```text
dug = set of (r, c) for each dig entry
ans = 0
for (r1, c1, r2, c2) in artifacts:
    ok = true
    for r in r1 .. r2:
        for c in c1 .. c2:
            if (r, c) not in dug:
                ok = false
    if ok:
        ans += 1
return ans
```

An artifact can be extracted exactly when every cell of the subgrid it occupies has been excavated, and the check tests precisely that conjunction over the rectangle's cells. Since artifacts do not overlap, each cell belongs to at most one artifact and the artifacts can be judged independently - digging a cell never helps or hurts another artifact's verdict. The entries of `dig` are unique, so the set loses nothing, and order of digging is irrelevant because only the final set of excavated cells matters.

## Complexity

- **Time:** `O(d + a)` expected, where `d = dig.length` and `a` is the number of artifacts: building the set is `O(d)`, and checking one artifact is at most 4 set lookups.
- **Space:** `O(d)` for the dug-cell set.

## Edge cases

- A `1 x 1` artifact needs exactly one dug cell.
- A `2 x 2` artifact needs all four cells - three dug cells are not enough.
- Dug cells that belong to no artifact are harmless.
- `n = 1` with a single-cell artifact and a single dig.
- Every artifact fully dug: the answer is `artifacts.length`.
- An artifact partially dug in a corner cell only: it is not counted.
