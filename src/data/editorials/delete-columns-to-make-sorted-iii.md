We have `n` strings of equal length and delete a common set of columns so that every row that remains is lexicographically non-decreasing - each string read left to right is sorted. Return the minimum number of deleted columns. This is the row-wise sibling of the array-ordering problem, and the naive trap is a greedy pass that deletes any column violating some row: deleting a column can fix many rows, but keeping a column may be better overall, and greedy has no exchange argument here. The right framing is to choose the largest set of columns we can keep.

## The key observation

If we keep columns `j1 < j2 < ... < jk`, each row is sorted exactly when every consecutive pair of kept columns satisfies `strs[r][j_t] <= strs[r][j_{t+1}]` for all rows `r`. Non-adjacent pairs follow by transitivity, so only consecutive kept columns matter. That is a partial order on columns: `j` may precede `i` when every row has `strs[r][j] <= strs[r][i]`. We want the longest chain in column order, and the answer is `m` minus its length.

## Approach

Run a longest-increasing-subsequence DP over the column indices, comparing columns across all rows:

- `f[i]` = length of the longest valid kept-column subsequence ending at column `i`, initialized to 1 (keep `i` alone).
- For each `i`, try every earlier `j < i`: if for every row `strs[r][j] <= strs[r][i]`, then `f[i] = max(f[i], f[j] + 1)`.
- The maximum `f[i]` is the most columns we can keep, so return `m - max(f)`.

```text
m = len(strs[0])
f = [1] * m
for i in 0 .. m - 1:
    for j in 0 .. i - 1:
        if for all rows r: strs[r][j] <= strs[r][i]:
            f[i] = max(f[i], f[j] + 1)
return m - max(f)
```

## Correctness

Any set of kept columns whose rows are all sorted corresponds to a subsequence where each consecutive pair satisfies the comparison - so its length is at most the longest chain, and at least `m - (m - LIS)` columns must be kept... equivalently at least `m - LIS` columns must be deleted. Conversely, take the chain realizing the LIS: by construction each consecutive pair is `<=` in every row, and transitivity extends that to all pairs, so every row of the kept columns is non-decreasing and that many columns can be kept. Hence the minimum deletions is exactly `m - max(f)`. Keeping column order matters, which is why `j < i` is required.

## Complexity

- **Time:** `O(n · m²)` - for each of the `O(m²)` column pairs we scan all `n` rows; with `m, n <= 100` this is at most 10^6 character comparisons.
- **Space:** `O(m)` for the DP array.

## Edge cases

- One row `"edcba"`: the LIS of the string is 1, so 4 deletions.
- Every row already sorted: the full set of columns is a chain, answer 0.
- A single column: `f = [1]`, answer 0.
- Rows that disagree on the order of two columns: they cannot both be kept, and the chain picks the better one.
- All characters in a column equal across rows: the comparison is `<=` with equality, so the column chains freely.
- Duplicate columns: `<=` holds both ways, so both can be kept in order.
