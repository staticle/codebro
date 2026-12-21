Reshape a 1D array into an `m x n` matrix in row-major order, or return an empty 2D array when the element count does not match. Both `m * n` and the array length can reach 4 * 10^4, and the only real decision is whether the reshape is possible. The naive trap is slicing rows with an off-by-one boundary, or allocating the matrix first and then discovering that some elements have nowhere to go.

## The key observation

Every element must be used exactly once, so the reshape exists if and only if `m * n == len(original)`. When it does, the element at row `i`, column `j` is simply `original[i * n + j]` - the row-major index mapping - so row `i` is the contiguous slice `original[i*n .. i*n + n - 1]`.

## Approach

- If `m * n` differs from `len(original)`, return `[]`.
- Otherwise build `m` rows; row `i` is the slice starting at `i * n` with length `n`.
- Return the rows. The input array is only read, never mutated.

```text
if m * n != len(original):
    return []

ans = []
for i = 0 to m-1:
    row = []
    for j = 0 to n-1:
        row.push(original[i * n + j])
    ans.push(row)
return ans
```

When `m * n == len(original)`, the mapping `(i, j) -> i * n + j` is a bijection from the `m * n` grid cells onto the indices `0..len-1`: distinct pairs give distinct indices, and the largest index is `(m-1) * n + (n-1) = m * n - 1`. So every element is consumed exactly once and rows are filled in the required order. When the product differs, no allocation of all elements into an `m x n` grid exists, so the empty 2D array is the only correct answer.

## Complexity

- **Time:** `O(m * n)` - one visit per element.
- **Space:** `O(m * n)` for the returned matrix (beyond that, `O(1)`).

## Edge cases

- Mismatched sizes, such as `original = [1,2], m = 1, n = 1`: return `[]`.
- `m = 1`: a single row holding everything.
- `n = 1`: `m` rows of one element each.
- `m = n = 1` with a single element: `[[original[0]]]`.
- The empty result is an empty list of rows, not `m` empty rows.
- Order is row-major, so the first `n` elements always form the first row.
