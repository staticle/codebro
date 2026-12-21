The same cake as the easy version - an `m x n` grid of unit squares, a cost per horizontal and vertical cut line - but now `m, n <= 10^5`, so there can be 2 * 10^5 lines. The greedy is identical, yet the numbers change character: the total cost reaches about `2 * 10^5` cuts times `10^3` cost times `10^5` strips, roughly `2 * 10^13`, so the accumulator must be 64-bit (`long long` in C++, `long` in Java). The trap is an `int` accumulator, which overflows long before the input is exhausted, or re-deriving the order with a per-piece simulation, which is hopeless at this scale.

## The key observation

Compare two lines with costs `H` and `V` when `h` horizontal and `v` vertical strips exist. Cutting `H` first costs `H * v + V * (h + 1)`; cutting `V` first costs `V * h + H * (v + 1)`. The difference is `V - H`, so the larger cost should always be paid while the fewest perpendicular strips exist. An optimal schedule is therefore sorted by decreasing cost across both orientations.

## Approach

Sort both arrays in decreasing order. Two pointers walk the sorted arrays and `h`, `v` track the strip counts (initially 1 each). Each step pays the larger next cost multiplied by the strip count of the opposite orientation, then increments that orientation's strip count. Sorting is the whole algorithm; the scan is linear.

```text
sort horizontalCut descending
sort verticalCut descending
i = j = 0
h = v = 1
ans = 0
while i < m - 1 or j < n - 1:
    if j == n - 1 or (i < m - 1 and horizontalCut[i] > verticalCut[j]):
        ans += horizontalCut[i] * v
        i += 1
        h += 1
    else:
        ans += verticalCut[j] * h
        j += 1
        v += 1
return ans
```

Every line is eventually cut once for each strip of the other orientation that exists when it is cut, so the total of a schedule is `sum H_i * (1 + vertical cuts before i) + sum V_j * (1 + horizontal cuts before j)`. Exchanging an adjacent pair of different orientation changes this by `V - H`, so any schedule with a cheaper line before a more expensive perpendicular line can be improved. The greedy produces the unique (up to ties) decreasing order, hence its cost is minimal. The 64-bit accumulator is exact because the bound above fits comfortably in a signed 64-bit integer.

## Complexity

- **Time:** `O(m log m + n log n)` for sorting, `O(m + n)` for the merge.
- **Space:** `O(1)` extra beyond the input arrays.

## Edge cases

- `m = 1` or `n = 1`: only one orientation is cut, once per line.
- Ties in cost: order does not matter, the totals agree.
- Maximum values: `m = n = 10^5` with every cost `10^3` gives a total near `2 * 10^13`, which needs 64 bits.
- `m = 3, n = 2, horizontalCut = [1,3], verticalCut = [5]`: `5 + 3*2 + 1*2 = 13`.
