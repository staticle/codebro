The triangle of side `n` has `n^2` unit triangles, indexed by row `i` (1-indexed, `2i - 1` triangles per row) and position `j`. Starting from some red set, the process repeatedly colors any white triangle with at least two red neighbors. We must return a smallest initial red set after which the process ends with everything red. With `n` up to 1000 the answer has up to hundreds of thousands of entries; the trap is simulating the process or trying to verify greedily, when the task is to construct seeds.

## Approach

The construction works bottom-up in groups of four rows and alternates four row shapes. The apex `(1, 1)` is always seeded. Then for `i = n` down to `2`, with a phase counter `k` cycling modulo 4:

- `k = 0`: seed every upward triangle of row `i`, positions `1, 3, ..., 2i - 1`.
- `k = 1`: seed only `(i, 2)`.
- `k = 2`: seed upward triangles except the first, positions `3, 5, ..., 2i - 1`.
- `k = 3`: seed only `(i, 1)`.

```text
ans = [[1, 1]]
k = 0
for i = n down to 2:
    if k == 0:
        for j = 1, 3, ..., 2i - 1: ans.push([i, j])
    else if k == 1:
        ans.push([i, 2])
    else if k == 2:
        for j = 3, 5, ..., 2i - 1: ans.push([i, j])
    else:
        ans.push([i, 1])
    k = (k + 1) % 4
return ans
```

The reason this ignites the triangle is that a row which is fully red makes the next row fill: each triangle of that row already has red neighbors below it, and a single red seed supplies the second neighbor that starts a left-to-right chain reaction. Rows seeded with all upward triangles (or all but the first) fill even faster. After a row is consumed the orientation parity has shifted, so the seed that started the chain has moved one position - the four shapes are exactly the phases of that shift. The seeds in row `i - 1` also help complete row `i`, which is why the cycle interlocks instead of needing a full row at every level.

## Complexity

- **Time:** `O(n^2)` to emit the seeds, matching the output size.
- **Space:** `O(n^2)` for the returned list (about $n^2/2$ entries).

## Edge cases

- `n = 1`: the loop never runs and `[[1, 1]]` is already the whole triangle.
- `n = 2`: seeds `(1,1), (2,1), (2,3)`; the middle triangle gets three red neighbors.
- Positions are 1-indexed and `j` runs while `j < 2i`, so the last valid position `2i - 1` is included exactly once.
- Every coordinate is pushed once; duplicates would not be minimal.
- The order of the returned coordinates is irrelevant to the checker, though the reference emits them top-down.
