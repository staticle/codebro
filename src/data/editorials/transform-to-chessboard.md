A chessboard has no two 4-adjacent equal cells. We may swap any two rows or any two columns, and want the minimum number of swaps, or `-1`. The naive trap is searching over permutations - there are $n!$ row orders alone. The reference solution instead checks a structural condition on the row and column patterns and reduces the rest to two independent one-dimensional problems.

## The key observation

If a board can become a chessboard, every row is either some pattern `R` or its bitwise complement, and every column is either `C` or its complement: in a chessboard rows alternate between two complementary patterns, and swapping rows or columns only permutes them. Moreover such a board is determined by `R` and `C` via `board[i][j] = R[j] xor C[i] xor R[0]`, so the check is also sufficient - once rows and columns alternate, the board is a chessboard.

The board becomes a chessboard exactly when the first row can be permuted into an alternating pattern (column swaps) and the first column too (row swaps). The two are independent, so the answer is the sum of the two minimum swap counts.

## Approach

- Encode the first row and first column as bitmasks `R` and `C`.
- For every row, require it to equal `R` or `~R`, and count how many equal `R` (`sameRow`). Do the same for columns against `C` (`sameCol`). Any mismatch means `-1`.
- Define a helper `cost(mask, cnt)` giving the minimum swaps to make `mask` alternate, using `cnt` from the perpendicular direction only for feasibility:
  - If `n` is odd, the two values must appear with counts differing by one. If `mask` has the minority value 1 (`n // 2` ones), the target must start with 0, so the cost is the number of 1s at even positions; otherwise the target starts with 1 and the cost is the number of 0s at even positions.
  - If `n` is even, both values appear `n/2` times, both starting orientations are possible, and the cost is the minimum over them.
- Return `cost(R, sameRow) + cost(C, sameCol)`, or `-1`.

```text
R = first row as bits, C = first column as bits
sameRow = 0, sameCol = 0
for each row i:
    if row_i != R and row_i != ~R: return -1
    sameRow += (row_i == R)
for each column j:
    if col_j != C and col_j != ~C: return -1
    sameCol += (col_j == C)
a = cost(R, sameRow)
b = cost(C, sameCol)
return -1 if a == -1 or b == -1 else a + b
```

A swap can fix two misplaced lines at once, so for a binary sequence the minimum swaps to a target arrangement is the number of elements of one value sitting where the other belongs - exactly what `cost` computes with popcounts restricted to even or odd positions. The count conditions are precisely when an alternating arrangement exists, and for odd `n` the majority value forces the starting orientation.

## Complexity

- **Time:** $O(n^2)$ to read the board and compare every row and column, plus $O(1)$ for the helper.
- **Space:** $O(1)$ extra - two bitmasks and a few counters.

## Edge cases

- `n = 2`: an already-chessboard grid returns 0; `[[1,0],[1,0]]` returns `-1` because its rows are not two complementary patterns.
- Odd `n`: the two row types must differ in count by exactly one, enforced by the helper.
- Even `n`: each type must appear exactly `n/2` times.
- Rows valid but columns not: `-1`.
- Already a chessboard: both costs are 0.
