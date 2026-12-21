`p[i][j]` is the product of every element of `grid` except `grid[i][j]`, reduced modulo `12345`. Two naive routes are traps. Multiplying the other `n*m - 1` elements per cell is `O((nm)^2)`, up to 10^10 operations. Computing the total product and dividing is worse than slow: `12345 = 3 * 5 * 823` is composite, so modular inverses may not exist, and an element can be `0` modulo `12345` (any multiple of it), which destroys the total product. The reference avoids both with a prefix/suffix product sweep.

## The key observation

The "all except one" product factorizes as `prefix * suffix`, where the prefix covers elements before `(i, j)` in row-major order and the suffix covers elements after it. Each can be accumulated in a single pass, so two passes over the matrix - one backward, one forward - give every cell its answer in `O(nm)`.

## Approach

- Allocate `p` of the same shape; `mod = 12345`.
- Backward pass (`i` from `n-1` down, `j` from `m-1` down): store the current `suf` into `p[i][j]`, then `suf = suf * grid[i][j] % mod`. After this, `p[i][j]` holds the product of all elements strictly after `(i, j)`.
- Forward pass with `pre = 1`: multiply `p[i][j]` by `pre`, then `pre = pre * grid[i][j] % mod`.
- Return `p`.

```text
p = zeros(n, m)
suf = 1
for i in reverse(0 .. n-1):
    for j in reverse(0 .. m-1):
        p[i][j] = suf
        suf = suf * grid[i][j] % mod

pre = 1
for i in 0 .. n-1:
    for j in 0 .. m-1:
        p[i][j] = p[i][j] * pre % mod
        pre = pre * grid[i][j] % mod
return p
```

The backward pass maintains the invariant that `suf` is the product of all elements after the current position in row-major order, so the stored value is exactly the suffix product. The forward pass maintains the analogous prefix invariant, and at each cell `p[i][j]` becomes suffix times prefix = product of everything except `grid[i][j]`. Reducing modulo at every multiplication is valid because the answer is requested modulo `12345` and multiplication commutes with the modulus; it also keeps intermediates small.

## Complexity

- **Time:** `O(nm)` - two passes over the matrix.
- **Space:** `O(nm)` for the output matrix, `O(1)` extra.

## Edge cases

- `n * m = 2`: each cell receives the other element.
- A cell whose value is a multiple of `12345` (or of its factors) makes every other cell's product `0 mod 12345`, while that cell's own entry is the product of the rest.
- `12345` itself appears in the grid, as in the second example: no division is possible, which is exactly why the prefix/suffix approach is needed.
- Single row or single column: the flattened ordering still works, and the loops handle it.
- Large values (up to `10^9`): reduce modulo `12345` while accumulating - `suf * grid[i][j]` can reach about `10^13`, so the Java reference uses `long`.
