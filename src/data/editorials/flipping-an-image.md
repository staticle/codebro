Each row of an `n x n` binary matrix must be reversed and then inverted - every `0` becomes `1` and vice versa. With `n <= 20` almost anything runs fast, so the interesting part is doing both operations in one pass without a copy. The naive trap is to reverse a row into a new array and then invert it, which is correct but allocates, and the easy mistake in an in-place version is forgetting the middle element when `n` is odd.

## The key observation

Reversing swaps the pair `(row[i], row[j])`, and inverting turns the result into `(1 - row[j], 1 - row[i])`. If the two values differ, this pair equals the original pair, so nothing needs to change. If they are equal, both become the opposite value. So a two-pointer scan only has to flip equal pairs, and when the pointers meet, the single middle cell is always inverted.

## Approach

- For each row, set `i = 0` and `j = n - 1`.
- While `i < j`: if `row[i] == row[j]`, flip both with `row[i] ^= 1; row[j] ^= 1`. Then move `i` right and `j` left.
- If `i == j`, flip the middle cell.
- Return the mutated matrix.

```text
for row in image:
    i = 0
    j = len(row) - 1
    while i < j:
        if row[i] == row[j]:
            row[i] = 1 - row[i]
            row[j] = 1 - row[j]
        i += 1
        j -= 1
    if i == j:
        row[i] = 1 - row[i]
return image
```

The pair invariant is that before each iteration the cells outside `[i, j]` already hold their final reversed-and-inverted values. A pair with equal values must end as the inverted value in both positions; a pair with different values is unchanged by the combined operation. The middle cell has no partner, so reversal leaves it in place and only inversion applies. Every row is processed independently, so the final matrix is exactly the horizontal flip followed by the inversion.

## Complexity

- **Time:** `O(n^2)` - each of the `n^2` cells is visited once.
- **Space:** `O(1)` extra - the matrix is modified in place and returned.

## Edge cases

- `n = 1`: the single cell is inverted.
- Odd `n`: the middle column is inverted, never swapped.
- Even `n`: every cell belongs to a pair.
- A row of equal values flips entirely; a row of alternating values stays as it is.
- All zeros becomes all ones, and all ones becomes all zeros.
- The reference mutates the input matrix, which is fine because the return value is the answer.
