Given an `m x n` binary matrix and an integer `numSelect`, choose exactly `numSelect` distinct columns so that as many rows as possible are covered. A row is covered when every `1` in it sits in a selected column; a row with no `1`s is covered no matter what. With `m, n <= 12`, the number of column subsets is at most `2^12 = 4096`, so enumeration is the intended approach. The naive trap is rescanning every cell of every row for every subset; encoding each row as a bitmask turns the coverage test into a single AND.

## Approach

- Build `rows[i]`, an `n`-bit mask of the `1`s in row `i`.
- Enumerate every mask from `1` to `2^n - 1` and skip those whose popcount is not `numSelect` - each surviving mask is exactly one legal selection of columns.
- A row mask `x` is covered by `mask` iff `(x & mask) == x`: every set bit of `x` is also set in `mask`. An all-zero row passes this test for every mask, matching the definition.
- Track the largest covered count over all legal masks.

```text
rows = [bitmask of 1s in each matrix row]
ans = 0
for mask in 1 .. (1 << n) - 1:
    if popcount(mask) != numSelect:
        continue
    covered = 0
    for x in rows:
        if (x & mask) == x:
            covered += 1
    ans = max(ans, covered)
return ans
```

The loop visits exactly the subsets of columns of size `numSelect`, and for each one `(x & mask) == x` holds exactly when the selection contains every column where row `x` has a `1` - the definition of covered, with empty rows trivially included. Taking the maximum over precisely the legal selections therefore returns the optimal number of covered rows. Popcount can be computed by the standard bit trick or a language builtin; `n <= 12` means even a per-bit loop would be cheap.

## Complexity

- **Time:** `O(2^n * m)` - at most 4096 masks, each tested against 12 row masks.
- **Space:** `O(m)` for the row masks; the enumeration is constant extra space.

## Edge cases

- `numSelect == n`: only the full mask qualifies and every row is covered, so the answer is `m`.
- An all-zero matrix: every row is covered by any selection, so the answer is `m`.
- A row of all ones: covered only when every column is selected.
- `numSelect >= 1` by the constraints, so starting the mask loop at `1` skips nothing.
- Rows with identical bitmasks are counted separately, once per row entry - the loop iterates over `rows`, not over distinct masks.
