Decode `"<col1><row1>:<col2><row2>"` and list every cell in the rectangle, ordered first by column and then by row. The input is always exactly five characters with single-letter columns and single-digit rows. The naive trap is row-major output - rows outside, columns inside - which yields `A1 B1 ...` instead of `A1 A2 ... B1`.

## The key observation

With single-letter columns and single-digit rows, each cell is just two characters: the column letter and the row digit. The required order is column-major, so the column loop must be outermost, and the endpoints are simply `s[0]`, `s[1]`, `s[3]`, `s[4]`.

## Approach

Iterate the column character from `s[0]` to `s[3]` and, inside, the row digit from `s[1]` to `s[4]`, appending the two-character cell each time. The Python reference converts with `ord`/`chr` and `int`; the C++ reference iterates `char` values directly, which works because both fields are single characters.

```text
ans = []
for col in s[0]..s[3]:
    for row in s[1]..s[4]:
        ans.append(col + row)
return ans
```

Correctness: the nested loops enumerate exactly the pairs $(c, r)$ with $c_1 \le c \le c_2$ and $r_1 \le r \le r_2$ - the full Cartesian product - and the column-outermost nesting emits them in non-decreasing order first by column, then by row. Each appended string is the cell's `"<col><row>"` representation, so the returned list is exactly the requested set in the requested order.

## Complexity

- **Time:** $O((c_2 - c_1 + 1)(r_2 - r_1 + 1))$ - one step per output cell.
- **Space:** $O(1)$ besides the output list.

## Edge cases

- Single cell `"A1:A1"`: returns `["A1"]`.
- One column, many rows `"A1:A9"`: nine cells in row order.
- One row, many columns `"A1:F1"`: six cells, one per column.
- Full range `"A1:Z9"`: 234 cells, still starting `A1, A2, ...`.
- Reversed coordinates are excluded by the constraints ($c_1 \le c_2$, $r_1 \le r_2$), so the loops are never empty.
- Rows are single digits by the constraints, so character iteration and numeric iteration coincide; multi-digit rows would require parsing instead.
