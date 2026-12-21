We need the top-left corner of a submatrix of `board` matching `pattern`, where pattern letters stand for digits - consistently, and distinct letters for distinct digits - while pattern digits must match literally. Both dimensions are at most 50, so checking every possible origin costs at most `50 * 50` windows times `50 * 50` cells, a few million comparisons. The naive trap is checking only that a letter always maps to the same board value; the "distinct letter, unique digit" requirement also forbids two different letters from sharing a digit, which needs the reverse mapping.

## Approach

Scan origins in row-major order so the first match is automatically the lowest row, then lowest column. For each origin, compare the window cell by cell using two maps: `d1` from pattern letter to board digit, and `d2` from board digit back to pattern letter. A literal digit in the pattern must equal the board cell. A letter must agree with any earlier assignment in both directions, then records its pair. Any violation rejects the window.

```text
m, n = dimensions(board); r, c = dimensions(pattern)
for i in 0..m-r:
    for j in 0..n-c:
        if matches(i, j):
            return [i, j]
return [-1, -1]

matches(i, j):
    d1 = {}   # letter -> digit
    d2 = {}   # digit -> letter
    for a in 0..r-1:
        for b in 0..c-1:
            p = pattern[a][b]
            v = board[i+a][j+b]
            if p is a digit:
                if int(p) != v: return false
            else:
                if p in d1 and d1[p] != v: return false
                if v in d2 and d2[v] != p: return false
                d1[p] = v
                d2[v] = p
    return true
```

`matches` returns true exactly when the window admits a valid replacement: literal digits match, `d1` enforces that each letter has a single value, and `d2` enforces injectivity so distinct letters get distinct digits. Conversely any valid matching satisfies all these checks, so acceptance is equivalent to matching. Because origins are tried in row-major order, the first accepted window is the required one; if none is accepted, `[-1, -1]` is correct.

## Complexity

- **Time:** `O((m-r+1) * (n-c+1) * r * c)` - at most about 6.25 million cell checks.
- **Space:** `O(1)` - the maps hold at most 26 letters and 10 digits.

## Edge cases

- Pattern larger than the board: the origin loops are empty, so the answer is `[-1, -1]`.
- All-digit pattern: it must appear literally in the board.
- A repeated letter must hit the same digit every time it occurs.
- Two letters mapping to the same digit are rejected by the reverse map, even if the forward map alone is consistent.
- Single-cell pattern: the first board cell equal to the literal digit, or the first cell for a lone letter.
