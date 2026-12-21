Rows of `bank` are binary strings; a `1` is a security device. A laser beam connects two devices in different rows when every row strictly between them has no devices. Return the total number of beams, with up to `500 x 500` cells. The naive trap is to sum products over every pair of non-empty rows - that overcounts, because an intermediate row with devices blocks those beams (the first example has no beams between rows 0 and 3 for exactly this reason).

## The key observation

Empty rows are transparent: they neither create nor block beams. So beams only exist between consecutive non-empty rows. If the non-empty rows have device counts `c[0], c[1], ..., c[t-1]` in order, every device on row `c[x]` pairs with every device on `c[x+1]`, and no other pairs are possible. The answer is `sum of c[x] * c[x+1]`.

## Approach

One pass keeps the count of the previous non-empty row. For each row, count its `'1'`s; if the count is positive, add `prev * cur` and update `prev`.

```text
ans = 0
prev = 0
for row in bank:
    cur = number of '1' in row
    if cur > 0:
        ans += prev * cur
        prev = cur
return ans
```

Each beam has a unique pair of consecutive non-empty rows, and between those rows there is nothing to block it, so the product `prev * cur` counts exactly the beams in that gap. Summing over gaps counts each beam once. A row with zero devices changes nothing: skipping it leaves `prev` pointing at the last non-empty row, which is exactly the neighbor of the next non-empty row.

## Complexity

- **Time:** `O(m * n)` - every cell is inspected once.
- **Space:** `O(1)` beyond the input.

## Edge cases

- Fewer than two non-empty rows: zero beams.
- Leading or trailing empty rows: ignored.
- A single row: zero.
- All rows empty: zero.
- Several devices in one row: each contributes separately through the product.
