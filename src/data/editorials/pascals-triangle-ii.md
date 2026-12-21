Pascal's triangle starts with a single `1`; each later entry is the sum of the two entries above it. We only need row `rowIndex` (0-indexed), and the follow-up asks for `O(rowIndex)` extra space, which rules out materialising the whole triangle and suggests updating one row in place.

## Approach

Hold a single array `f` of length `rowIndex + 1`, initialised to `1` - that is already row 0 (`[1]`) and row 1 (`[1, 1]`). For each row `i` from `2` up to `rowIndex`, every interior position `j` (`1 <= j < i`) becomes `f[j] + f[j-1]`, the two values directly above it.

The order of the inner loop is the key: iterate `j` from `i-1` down to `1`. Then `f[j-1]` has not yet been overwritten for this row and still holds row `i-1`'s value, while `f[j]` is updated in place. Going left to right would reuse the new value of `f[j-1]` and produce wrong sums - it would effectively add the same entry twice. The endpoints `f[0]` and `f[i]` stay `1` and are never touched.

```text
k = rowIndex
f = [1] * (k + 1)
for i in 2..k:
    for j in i-1 down to 1:
        f[j] = f[j] + f[j-1]
return f
```

Invariant: at the start of iteration `i`, `f[0..i-1]` is row `i-1`. The descending pass sets each interior `f[j]` to old `f[j] + f[j-1]`, which is the definition of row `i`, and leaves `f[0]` and `f[i]` equal to `1`. Induction from the all-ones row 1 gives row `rowIndex` at the end.

## Complexity

- **Time:** `O(k^2)` - the inner pass runs `i-1` times on row `i`, summing to `k(k+1)/2` updates.
- **Space:** `O(k)` for the single array, which meets the follow-up.

## Edge cases

- `rowIndex = 0` returns `[1]`; `rowIndex = 1` returns `[1, 1]`; both skip the loop.
- `rowIndex = 33` is the maximum; the largest coefficient, `C(33,16) = 1166803110`, still fits a signed 32-bit integer.
- The binomial formula `C(k, j) = C(k, j-1) * (k-j+1) / j` computes the row in `O(k)` time, but needs care with overflow and exact integer division; the DP avoids both.
