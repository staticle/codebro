Each letter in `words` and `result` stands for a distinct digit, no number may have a leading zero, and the addends must sum to `result`. With at most 10 distinct letters the raw search space is `10!` digit assignments, and evaluating the whole equation for each is wasteful and error-prone, especially with the leading-zero rule. The reference does grade-school addition instead, deciding one column at a time.

## The key observation

Addition is local to each column: the sum of the digits in a column plus the carry from the right must end in the digit of the result's column, and what overflows becomes the carry. So we can walk columns right to left, rows top to bottom, keeping a running balance and pruning as soon as a column fails.

## Approach

- Append `result` to `words`; the last row is the target and the rows before it are addends.
- Recurse on `(row, col, balance)` starting at `(0, 0, 0)`.
- If `col` is past the longest word, the equation holds exactly when `balance == 0`.
- If `row` is past the last word, the column is finished: require `balance % 10 == 0`, then recurse to the next column with carry `balance // 10`.
- Skip rows with no character in this column.
- For the current letter, taken from the right end, add its digit for addend rows and subtract it for the result row.
- If the letter is already mapped, reuse the digit; otherwise try every unused digit, rejecting `0` at a leading position (`col == len(word) - 1` and `len(word) > 1`), assign it, recurse, and undo on failure.

```text
solve(row, col, balance):
    if col == maxLen: return balance == 0
    if row == rows: return balance % 10 == 0 and solve(0, col + 1, balance // 10)
    w = words[row]
    if col >= len(w): return solve(row + 1, col, balance)
    letter = w[len(w) - 1 - col]
    sign = (row < rows - 1) ? +1 : -1
    if letter is mapped: return solve(row + 1, col, balance + sign * digit(letter))
    for d in 0..9 where d is unused and (d != 0 or allowed at this position):
        map letter -> d
        if solve(row + 1, col, balance + sign * d): return true
        unmap letter
    return false
```

The invariant is that `balance` entering row `row` of column `col` equals the carry from column `col - 1` plus the signed digits already processed in column `col`. A column matches only if its total is a multiple of 10, with the quotient as carry, so the boundary test is necessary and sufficient. After the last column the only valid carry is zero. The maps enforce a bijection between letters and digits, and the leading-zero guard keeps every decoded number valid. Backtracking tries every admissible assignment, so it returns true iff one exists.

## Complexity

- **Time:** exponential in the worst case, bounded by `O(10^L)` assignments for `L <= 10` distinct letters, times the per-column work; column-boundary pruning cuts most branches.
- **Space:** `O(L + C)` for the maps and recursion depth, where `C` is the longest word length.

## Edge cases

- A one-letter word may legitimately be `0`; the leading-zero rule only applies when `len(word) > 1`.
- The result may be longer than every addend; the carry chain handles the extra column.
- A letter appearing only in `result` is still assigned and constrained.
- Ten distinct letters use every digit exactly once.
- No valid mapping: every branch fails and the search returns false.
