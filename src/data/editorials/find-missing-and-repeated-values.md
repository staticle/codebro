An `n x n` grid should contain each of `1..n^2` exactly once, but one value appears twice (`a`) and one is absent (`b`); return `[a, b]`. With `n <= 50` there are at most 2500 cells. The naive trap is searching for each value in the grid, or sorting the flattened grid and scanning adjacent pairs - `O(n^4)` or `O(n^2 log n)` when a single counting pass is enough.

## Approach

Allocate a count array of length `n^2 + 1`, walk every cell once, and increment its counter. Then scan the value range `1..n^2`: the value with count 2 is the repeated one and the value with count 0 is the missing one. The `O(n^2)` extra space is tiny at these constraints; an in-place sign-marking variant would trade it for mutating the grid.

```text
n = len(grid)
cnt = array of n*n+1 zeros
for row in grid:
    for v in row:
        cnt[v] += 1
ans = [0, 0]
for v in 1 .. n*n:
    if cnt[v] == 2: ans[0] = v
    if cnt[v] == 0: ans[1] = v
return ans
```

Every grid value lies in `1..n^2` by the constraints, so the counting array is always in bounds. The promised input has exactly one value with count 2 and exactly one with count 0, while every other value has count 1 - so the two tests identify `a` and `b` uniquely, in the required order. The Java reference fills `ans[0]` on the fly when a second occurrence is seen, then returns the first value whose count stayed 0.

## Complexity

- **Time:** `O(n^2)` - one pass over the grid plus one over the value range.
- **Space:** `O(n^2)` for the counters.

## Edge cases

- `n = 2`, the minimum: four cells, e.g. `[[1,3],[2,2]]` gives `[2,4]`.
- The repeated value can be smaller or larger than the missing one - the answer order is by role, not by value.
- The repeated value may be `1` or `n^2`; the count array covers both ends of the range.
- The duplicate appears exactly twice, never three times, so `== 2` is the right test.
- A value never appears more than twice, so no counter can exceed 2.
