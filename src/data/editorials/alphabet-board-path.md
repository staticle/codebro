The board is the usual five-by-five block of letters plus a lone `z` at `(5,0)`, and we start at `a` at `(0,0)`. For each character of `target` we walk to its cell and emit `!` there, using as few moves as possible. Because every cell in rows 0-4 is open, the minimal move count is the Manhattan distance; the only geometry to respect is the missing part of row 5, so the order of moves matters.

## Approach

- Track the current position `(i, j)`, starting at `(0, 0)`.
- For each character `c`: `v = c - 'a'`, `x = v // 5`, `y = v % 5`.
- Move left while `j > y`, up while `i > x`, right while `j < y`, down while `i < x`.
- Append `!` and concatenate all moves.

```text
i = 0; j = 0; ans = []
for c in target:
    v = c - 'a'
    x = v div 5; y = v mod 5
    while j > y: j -= 1; ans.append('L')
    while i > x: i -= 1; ans.append('U')
    while j < y: j += 1; ans.append('R')
    while i < x: i += 1; ans.append('D')
    ans.append('!')
return join(ans)
```

Every move changes one coordinate by one, so per character the number of moves is `|i - x| + |j - y|` - the Manhattan distance, which is a lower bound for any path on the board. The produced path is therefore optimal in length. It is also legal: rows 0-4 contain every column, while row 5 contains only column 0. Moving left before right and up before down means we never move right or down while on row 5: when the target is `z` we first set `j = 0` and then descend at column 0, and when leaving `z` we move up before any right move. The `!` is emitted after arriving, so it records exactly the intended character.

## Complexity

- **Time:** `O(|target|)` - each character costs at most 11 moves.
- **Space:** `O(|target|)` for the output.

## Edge cases

- Target `a`: just `!`.
- Target `z` from the start: `DDDDD!`.
- Repeated characters such as `zz`: `DDDDD!!` - the second `z` needs no move.
- Only `z` occupies row 5, so no other letter can expose the irregular row.
- Every character gets exactly one `!`.
- The path is not unique; any Manhattan-shortest legal path is accepted.
