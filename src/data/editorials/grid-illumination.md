An `n x n` grid, with `n` up to `10^9`, starts with every lamp off. Given up to 20,000 lamp positions to turn on and 20,000 queries, each lamp lights its row, column, and both diagonals. For each query, report whether its cell is lit, then switch off every lamp in the 3x3 block around it. The naive traps are allocating the grid - `10^18` cells - or marking every lit cell for every lamp, which is just as huge. Only the lines through the lamps and the queried neighborhoods ever matter.

## Approach

1. Put the lamps in a hash set to drop duplicates.
2. Count lamps per line in four hash maps: `row[r]`, `col[c]`, `diag1[r - c]`, `diag2[r + c]`.
3. For a query `(i, j)`, it is lit iff any of `row[i]`, `col[j]`, `diag1[i - j]`, `diag2[i + j]` is positive; record `1` or `0`.
4. Then visit the nine cells `(x, y)` with `x` in `i-1..i+1` and `y` in `j-1..j+1`: if `(x, y)` is an on lamp, remove it from the set and decrement all four counters.

No bounds check is needed when only set members are visited, since every lamp is inside the grid; the C-family reference checks bounds anyway.

```text
gridIllumination(n, lamps, queries):
    on = set of (i, j) in lamps
    row, col, diag1, diag2 = counters
    for (i, j) in on:
        row[i] += 1; col[j] += 1
        diag1[i - j] += 1; diag2[i + j] += 1
    ans = []
    for (i, j) in queries:
        ans.append(1 if row[i] or col[j] or diag1[i - j] or diag2[i + j] else 0)
        for x in i-1..i+1:
            for y in j-1..j+1:
                if (x, y) in on:
                    remove (x, y) from on
                    row[x] -= 1; col[y] -= 1
                    diag1[x - y] -= 1; diag2[x + y] -= 1
    return ans
```

A cell is illuminated exactly when some on lamp shares its row, its column, its main diagonal (same `r - c`), or its anti-diagonal (same `r + c`). The four counters hold exactly the number of on lamps on each of those lines: they are incremented once per distinct lamp and decremented whenever that lamp is switched off. A positive counter is therefore equivalent to being illuminated, and a zero counter means no lamp remains on that line. The 3x3 loop visits precisely the query cell and its eight neighbors, as the rules require, and the set guarantees each lamp is removed - and its counters decremented - once even if it was listed repeatedly.

## Complexity

- **Time:** `O(L + Q)` expected - one hash operation per lamp and a constant number per query.
- **Space:** `O(L)` for the lamp set and the four counters; the grid size `n` is irrelevant.

## Edge cases

- Duplicate lamp entries: deduplicated by the set.
- Repeated identical queries: the answer can stay `1` if no lamp lies in the 3x3 block.
- Query on a lamp: lit by that lamp, which is then removed.
- No lamps: every answer is `0`.
- `n = 1`: only cell `(0, 0)` exists.
- Lamps far from every query stay on for the whole process.
