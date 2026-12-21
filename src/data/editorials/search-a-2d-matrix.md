You are given an `m x n` matrix where every row is sorted and the first value of each row is greater than the last value of the previous row, and you must decide whether a target occurs in it in `O(log(m * n))` time.

The naive trap is to binary search each row separately. That is `O(m log n)` - correct, but it does not meet the stated bound - and a linear scan is `O(mn)`. The second property is the important one: it is not just "rows are sorted", it glues the rows into a single ordering.

## The key observation

If you read the matrix row by row, you get one non-decreasing array of `m * n` values. Within a row it is sorted; between rows, the last value of row `i` is smaller than the first value of row `i + 1`. So the whole matrix is a sorted array stored in a grid, and a single binary search over its virtual indices is enough.

Index `p` of that virtual array maps to `matrix[p / n][p % n]`; no copy is needed.

## Approach

The reference solutions use a lower-bound binary search:

- `left = 0`, `right = m * n - 1`.
- While `left < right`: `mid = (left + right) >> 1`, read `matrix[mid / n][mid % n]`.
- If that value is `>= target`, the first position that could hold the target is `mid` or earlier, so `right = mid`.
- Otherwise every position up to `mid` is too small, so `left = mid + 1`.
- When the loop stops, `left == right` is the first index whose value is `>= target`; return whether that value equals the target.

```text
n = number of columns
left = 0
right = m * n - 1
while left < right:
    mid = (left + right) / 2
    value = matrix[mid / n][mid % n]
    if value >= target:
        right = mid
    else:
        left = mid + 1
return matrix[left / n][left % n] == target
```

Correctness: the loop maintains that the answer (the first index with a value `>= target`, if any) lies in `[left, right]`. The `>=` test moves `right` onto a still-possible index, while the `<` test discards a range that can only contain smaller values. At termination the single remaining index is that lower bound, so comparing its value with the target decides membership exactly.

## Complexity

- **Time:** `O(log(m * n))` - the search range halves each iteration.
- **Space:** `O(1)` - only indices.

## Edge cases

- A `1 x 1` matrix.
- Target smaller than everything or larger than everything - the lower bound is 0 or `m * n - 1`, and the final equality check rejects it.
- Duplicate values - `>=` keeps the first occurrence, equality still works.
- Target in the last row or the last column - the `mid / n`, `mid % n` mapping covers every cell once.
