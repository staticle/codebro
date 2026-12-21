A binary grid contains 4-directionally connected groups of land cells, and two islands count as the same shape if one can be turned into the other by translation, a rotation of 90, 180 or 270 degrees, or a reflection. The task is to count the distinct shapes. The naive trap is to compare raw DFS coordinate lists, which depend on traversal order and offset; translating to the origin alone still separates rotated or mirrored copies, and bounding boxes fail because rotation swaps width and height.

## The key observation

The allowed symmetries are exactly the eight elements of the dihedral group acting on coordinates: `(i, j)`, `(i, -j)`, `(-i, j)`, `(-i, -j)` and the four swaps `(j, i)`, `(j, -i)`, `(-j, i)`, `(-j, -i)`. Two islands are equivalent if and only if some one of these maps one onto a translate of the other. So each island can be reduced to a canonical key: apply all eight transforms, translate every variant so its lexicographically smallest point is the origin, sort each variant's points, then take the lexicographically smallest of the eight variants. Equivalent islands produce identical keys, and only equivalent islands do.

## Approach

Scan every cell. When a `1` is found, run a DFS that appends each cell to a `shape` list and clears it to `0`, so no separate visited matrix is needed.

For each collected shape, build eight coordinate lists - one per symmetry - by mapping each `(i, j)` through the eight formulas above. Sort each list lexicographically, then subtract its first point from every point, which removes translation. Finally sort the eight normalized lists and keep the first as the canonical form.

Insert each canonical form into a set; its size is the answer, one entry per equivalence class.

```text
normalize(shape):
    variants = eight empty lists
    for (i, j) in shape:
        variants[0] += (i, j)      variants[1] += (i, -j)
        variants[2] += (-i, j)     variants[3] += (-i, -j)
        variants[4] += (j, i)      variants[5] += (j, -i)
        variants[6] += (-j, i)     variants[7] += (-j, -i)
    for v in variants:
        sort v
        for p in v:
            p -= v[0]
    sort variants
    return variants[0]

seen = empty set
for each cell (i, j) with grid[i][j] == 1:
    shape = []
    dfs(i, j, shape)          # appends cells, clears them to 0
    seen.add(normalize(shape))
return size(seen)
```

The DFS collects exactly one 4-connected component: it follows only orthogonal neighbors and erases cells as it visits them. Sorting then subtracting the first point identifies translates exactly while preserving relative coordinates, and the minimum over the eight variants is invariant under the whole symmetry group because a symmetry only permutes the orbit. Hence equal keys mean a symmetry plus translation maps one island onto the other, and the set counts equivalence classes.

## Complexity

- **Time:** `O(mn + sum s_i log s_i)` where `s_i` is the size of island `i` - scanning is `O(mn)`, and each island builds `8 s_i` points and sorts eight lists of length `s_i`.
- **Space:** `O(mn)` in the worst case for the DFS recursion and grid clearing, plus `O(s)` per island for variants and `O(sum s_i)` for the stored keys.

## Edge cases

- All water: no islands are found and the answer is `0`.
- Single cell: the canonical form is `((0, 0))`, so it counts once.
- Two L shapes that are mirror images: they match under reflection and count once.
- Two shapes differing only by a quarter turn: they match under rotation and count once.
- Islands touching only diagonally: they are separate 4-connected components and are counted separately.
