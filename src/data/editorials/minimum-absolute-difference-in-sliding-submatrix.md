For every k×k window of a matrix, report the smallest absolute difference between two distinct values inside it, or 0 if all values are equal. The dimensions are at most 30, so there are at most 900 windows - tiny. The naive trap is comparing all pairs of cells in a window, `O(k^4)` per window, when sorting the window's k² values once makes the closest pair adjacent.

## The key observation

After sorting the values, the minimum gap between distinct values is attained by an adjacent pair: for a < b < c, both b-a and c-b are at most c-a. So one sort plus one linear scan replaces all-pairs comparison - no sliding multiset or incremental structure is needed at these sizes.

## Approach

- For each top-left corner (i, j), collect the k² values of its window into a list and sort it.
- Scan adjacent entries, skipping equal ones, and keep the minimum difference.
- If no differing pair exists, store 0 (the problem's note for a single distinct value).
- Store the result in `ans[i][j]`.

```text
ans = zeros(m-k+1, n-k+1)
for i in 0 .. m-k:
    for j in 0 .. n-k:
        vals = [ grid[x][y] for x in i..i+k-1 for y in j..j+k-1 ]
        sort(vals)
        d = infinity
        for t in 1 .. len(vals)-1:
            if vals[t] != vals[t-1]:
                d = min(d, vals[t] - vals[t-1])
        ans[i][j] = (d == infinity) ? 0 : d
```

Each window is computed independently and exactly: sorting only reorders values, and for any two distinct values a < c the sorted order contains a chain of values between them whose adjacent gaps sum to c - a, so no adjacent gap exceeds c - a. The minimum over all pairs therefore equals the minimum over adjacent differing pairs. Duplicates are skipped because equal values are not distinct, and a window with a single distinct value correctly yields 0.

## Complexity

- **Time:** `O((m-k+1)(n-k+1) * k^2 log k)` - sorting each window dominates.
- **Space:** `O(k^2)` for the temporary list, plus the output.

## Edge cases

- k = 1: every window is a single value, so all answers are 0.
- k = min(m, n): one window per row or column.
- Negative values: sorting handles them unchanged.
- Duplicates: equal values are skipped, so `[1, 1, 5]` gives 4.
- All values equal: 0.
