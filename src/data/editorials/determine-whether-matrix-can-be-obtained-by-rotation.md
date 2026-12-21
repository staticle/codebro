Two $n \times n$ binary matrices `mat` and `target` are given; decide whether rotating `mat` by some multiple of 90 degrees clockwise makes it equal `target`. With $n \le 10$ there are only four rotations to consider, so any honest simulation is fast - the interesting part is doing it without ever building a rotated copy.

The naive trap is to physically rotate `mat` up to four times, each rotation touching $n^2$ cells, and compare after each - correct, but it writes a new matrix each round and needs careful index arithmetic anyway. The reference inlines the rotations into the comparison instead.

## The key observation

For each cell $(i, j)$ of the target, exactly one cell of `mat` lands there under each rotation: `mat[i][j]` for 0 degrees, `mat[j][n-1-i]` for 90 degrees, `mat[n-1-i][n-1-j]` for 180 degrees, and `mat[n-1-j][i]` for 270 degrees. A rotation remains a candidate as long as every target cell checked so far matches its corresponding source cell. Four booleans, packed into a 4-bit mask, track the surviving rotations.

## Approach

Initialise `ok = 0b1111` - all four rotations possible. For every $(i, j)$, compare `target[i][j]` against the four source cells above, clearing the matching bit on each mismatch. If `ok` ever becomes 0, no rotation can work, so return false immediately. After the scan, return whether `ok` is nonzero.

```text
ok = 0b1111
for i in 0..n-1:
    for j in 0..n-1:
        if mat[i][j] != target[i][j]:             ok &= ~0b0001
        if mat[j][n-1-i] != target[i][j]:         ok &= ~0b0010
        if mat[n-1-i][n-1-j] != target[i][j]:     ok &= ~0b0100
        if mat[n-1-j][i] != target[i][j]:         ok &= ~0b1000
        if ok == 0: return false
return ok != 0
```

Bit $k$ is set after processing a set of cells exactly when rotation $k$ maps every processed target cell to an equal source cell - an invariant maintained by clearing a bit precisely on a mismatch. At the end all $n^2$ cells have been checked, so a surviving bit means that rotation transforms `mat` into `target` everywhere. Conversely, if some rotation works, its bit is never cleared, so `ok` ends nonzero. The four index formulas enumerate exactly the four rotations (identity, quarter turn, half turn, three-quarter turn), in some order.

## Complexity

- **Time:** $O(n^2)$ - four comparisons per cell, constant work each.
- **Space:** $O(1)$ - one integer mask.

## Edge cases

- `n = 1`: rotations do nothing, so the answer is whether the single entries are equal.
- `target` equal to `mat`: the identity bit stays set.
- Symmetric matrices where several rotations agree with `target`: any surviving bit suffices.
- `target` matching no rotation: `ok` reaches 0 and the function returns early.
- Binary entries make comparisons cheap, but the logic would work for any values.
