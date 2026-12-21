Flip whole rows or columns of a binary matrix any number of times to maximize the sum of its rows read as binary numbers. With `m, n <= 20`, the naive trap is enumerating flip combinations - up to `2^(m+n)` - when a greedy argument settles it.

## The key observation

The leading bit dominates. A row contributes `2^(n-1)` for its first bit and at most `2^(n-1) - 1` for all remaining bits together. So in an optimal matrix every row starts with 1: if a row starts with 0, flipping the whole row gains `2^(n-1)` and loses less than that. Once the leading column is all ones, no row flip can help - it would trade the leading bit for lower ones.

After that, columns are independent. Column `j` contributes `ones * 2^(n-j-1)`, and flipping it swaps `ones` for `m - ones`, so each column should take `max(ones, m - ones)`.

## Approach

- For each row whose first entry is 0, flip every entry in that row.
- For each column `j`, count the ones `cnt`.
- Add `max(cnt, m - cnt) * 2^(n-j-1)` to the answer.

```text
for each row i:
    if grid[i][0] == 0:
        for each column j:
            grid[i][j] ^= 1

ans = 0
for each column j:
    cnt = number of i with grid[i][j] == 1
    ans += max(cnt, m - cnt) * (1 << (n - j - 1))
return ans
```

Optimality: in any final matrix, a row with leading 0 can be improved by flipping it, so an optimal matrix has every leading bit set. For such a matrix, flipping column 0 together with every row changes nothing, so we may assume column 0 is never flipped; then the row flips are forced - exactly the rows whose first bit was 0 - and the remaining column flips are free. With rows fixed, each column's contribution depends only on its own flip, so choosing the flip that maximizes its ones count is optimal for every column simultaneously. The greedy achieves exactly this, hence it is optimal.

## Complexity

- **Time:** `O(m n)` - one pass over the rows and one over the columns.
- **Space:** `O(1)` beyond the input matrix.

## Edge cases

- `[[0]]`: the row flips to `[[1]]`, score 1.
- One column: every row flips to all ones, score `m`.
- One row `[0, 1]`: row flip gives `[1, 0]` = 2, then the second column flips to `[1, 1]` = 3.
- All zeros: rows become all ones, then each column contributes `m * 2^(n-j-1)`.
- Already optimal input: no row starts with 0 and every column has at least half ones, so the result is unchanged.
- Maximum size `20 x 20`: the score fits comfortably in a 32-bit integer (`20 * 2^19 < 2^24`).
