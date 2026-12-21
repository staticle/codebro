An `m x n` cake (here `m, n <= 20`) must be cut into `1 x 1` squares. A cut along horizontal line `i` costs `horizontalCut[i]` and a cut along vertical line `j` costs `verticalCut[j]`, paid on the piece being cut. Since a cut splits one piece, a line is paid once per piece it crosses: after `v` vertical cuts there are `v + 1` vertical strips, so a horizontal cut costs `horizontalCut[i] * (v + 1)`. The small bounds invite brute force or a DP over rectangles, but the trap is a greedy that takes the cheapest cut first - the multiplier grows with every perpendicular cut, so cheap cuts made early make expensive cuts be paid many times.

## The key observation

For two lines with costs `H` and `V`, with `h` horizontal and `v` vertical strips present, cutting `H` and then `V` costs `H * v + V * (h + 1)`, while the reverse order costs `V * h + H * (v + 1)`. The difference is `V - H`: the more expensive line should go first, whichever orientation it has. Repeatedly swapping an adjacent out-of-order pair therefore sorts the schedule by decreasing cost without increasing the total.

## Approach

Sort both arrays in decreasing order, keep two pointers and the current numbers of horizontal and vertical strips (`h = v = 1`). At each step take the larger of the two next costs:

- Horizontal: add `horizontalCut[i] * v`, then `h += 1`.
- Vertical: add `verticalCut[j] * h`, then `v += 1`.

When one array is exhausted, the remaining cuts of the other orientation are all taken.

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

Consider a schedule as the order in which lines are cut for the first time. Each line is paid once per strip of the other orientation that exists at that moment, so the total is `sum H_i * (1 + vertical cuts before i) + sum V_j * (1 + horizontal cuts before j)`. Swapping two adjacent lines of different orientation changes the total by exactly `V - H`, so an optimal schedule never places a cheaper line before a more expensive perpendicular one. The greedy performs these swaps until both arrays are exhausted in sorted order, so its total is optimal.

## Complexity

- **Time:** `O(m log m + n log n)` for the two sorts; the merge is `O(m + n)`.
- **Space:** `O(1)` beyond the sorted arrays.

## Edge cases

- `m = 1` or `n = 1`: only one array is non-empty and every cut is paid once.
- Equal costs: either order gives the same total.
- `m = 3, n = 2, horizontalCut = [1,3], verticalCut = [5]`: take `5`, then `3` twice, then `1` twice, for `13`.
- Two cuts of the same orientation never multiply each other, so their relative order is free.
