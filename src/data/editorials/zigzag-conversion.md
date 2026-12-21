Writing the string in a zigzag means walking down the rows, then up, then down again. The output is simply the rows concatenated in order. So the problem is not really about geometry - it is about deciding which row each character belongs to, and appending it there.

For `numRows = 4` the pattern of rows for indices `0, 1, 2, ...` is:

```text
0  1  2  3  4  5  6  7  8 ...
row 0: 0,      6,      12
row 1: 1,   5, 7,   11
row 2: 2, 4,    8, 10
row 3: 3,      9
```

The row sequence is `0,1,2,3,2,1,0,1,2,3,...`: it bounces at the top and bottom. That is the whole algorithm.

## Approach

Simulate the walk with a direction flag:

- Keep one string builder per row.
- Start at row `0`, moving down (`step = +1`).
- Append the character to `rows[row]`, then update `row += step`.
- At the top (`row == 0`) set `step = +1`; at the bottom (`row == numRows - 1`) set `step = -1`.

The only special case is `numRows == 1`, where the top and bottom are the same row and the direction would flip forever. Return `s` unchanged there.

An equivalent closed form exists: with period `p = 2 * numRows - 2`, index `i` sits at row `r = i % p` when `r < numRows` and at row `p - r` otherwise. It is useful when you want to read the output directly, but the simulation is easier to get right and has the same cost.

```text
if numRows == 1:
    return s
rows = array of numRows empty strings
row = 0
step = 1
for ch in s:
    rows[row] += ch
    if row == 0:
        step = 1
    else if row == numRows - 1:
        step = -1
    row += step
return rows joined in order
```

The simulation reproduces the definition: the character order is the input order, and the row changes by one in a direction that reverses exactly at the boundaries. Since each character is appended to the row the definition assigns it, concatenating the rows yields the required line-by-line reading.

## Complexity

- **Time:** `O(n)` - one append per character.
- **Space:** `O(n)` for the row builders, which hold the output.

## Edge cases

- `numRows == 1`: no zigzag exists; return the input.
- `numRows >= len(s)`: every character lands on its own row, and the output equals the input (the walk never reaches the bottom before the string ends).
- A single character: returns it for any `numRows`.
