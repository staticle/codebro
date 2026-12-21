A pizza has `3n` slices in a circle. Each round you take a slice, Alice takes the next one anti-clockwise, Bob the next one clockwise. Return the largest total you can collect.

Searching the game tree is exponential. The point of the problem is that the game collapses into a selection constraint on the circle.

## The key observation

Each round removes three consecutive slices and exactly one of them is yours. So you end up with exactly `n` slices, and no two of yours can be adjacent - after you take one, both its neighbors disappear. The converse also holds: any `n` pairwise non-adjacent slices can be collected, because between two of your remaining slices there is always at least one remaining slice that is not yours (true initially by non-adjacency, and preserved when a triple is removed around one of your slices), so taking your slices one at a time never lets a friend take one of yours.

So the problem is: choose `n` non-adjacent elements of a circle maximizing the sum.

## Approach

On a circle a legal selection cannot contain both the first and the last slice, so it is contained in `slices[:-1]` or in `slices[1:]`. Solve both as a path and take the maximum.

For a path `nums`, let `f[i][j]` be the best sum using the first `i` slices with at most `j` picks. Skipping slice `i` gives `f[i-1][j]`; taking it gives `f[i-2][j-1] + nums[i-1]`. The table is zero-initialized, so states mean "at most `j`" - acceptable because all sizes are positive and a path of `3n-1` slices always admits `n` non-adjacent picks, so the optimum uses exactly `n`.

```text
best(nums):                     # path, pick exactly n
    m = len(nums)
    f = (m + 1) x (n + 1) zeros
    for i in 1 .. m:
        for j in 1 .. n:
            f[i][j] = max(f[i-1][j],
                          (i >= 2 ? f[i-2][j-1] : 0) + nums[i-1])
    return f[m][n]

n = len(slices) / 3
return max(best(slices[:-1]), best(slices[1:]))
```

The recurrence is the standard weighted independent-set DP: every selection either excludes position `i` or includes it and excludes `i-1`. By induction `f[i][j]` is the best sum of at most `j` non-adjacent elements among the first `i`. Splitting the circle is exact because first and last are adjacent, so no legal circular selection uses both, and every result of either path DP is legal on the circle.

## Complexity

- **Time:** $O(n^2)$ - each `best` call fills $(3n) \times n$ states, twice, and $3n$ is the input length.
- **Space:** $O(n^2)$ for the table (the reference keeps the full 2D table; rolling rows would reduce it).

## Edge cases

- `n = 1` (three slices): each path has two slices and picks one, so the answer is the largest slice.
- All slices equal: any legal selection totals `n` times the size.
- First and last slice: the two-run split is what prevents taking both.
- Maximum input (500 slices, `n = 166`): the table has about $500 \times 167$ cells, well within limits.
