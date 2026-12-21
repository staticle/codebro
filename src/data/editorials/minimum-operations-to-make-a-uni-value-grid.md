You are given an $m \times n$ grid and an integer `x`. One operation adds `x` to or subtracts `x` from a single cell, and you must make every cell equal with the fewest operations, or return `-1`. With up to $10^5$ cells, trying every possible target and summing costs is $O(V^2)$ done naively, and picking the arithmetic mean is the classic trap: the mean minimizes squared error, while this problem charges absolute error.

## The key observation

Every operation changes a value by exactly `x`, so each value stays in its residue class mod `x`. All cells must therefore share the same remainder, or the task is impossible. Once they do, write each value as $v = r + x \cdot q_v$: reaching a target $t = r + x \cdot q_t$ costs exactly $|q_v - q_t|$ operations, and the total is the absolute-deviation sum $\sum |q_v - q_t|$, minimized when $q_t$ is a median of the $q_v$.

## Approach

Flatten the grid, check every value against the first one's remainder mod `x`, and bail out with `-1` on a mismatch. Sort the values and take the middle element as the target. The total is the sum of `abs(v - mid) / x`.

```text
vals = all grid entries
r = vals[0] % x
for v in vals:
    if v % x != r:
        return -1
sort(vals)
mid = vals[len(vals) / 2]
return sum(abs(v - mid) / x for v in vals)
```

A median minimizes $\sum |v - t|$: for a target below the median there are at least as many values above it as below, so moving the target one step right lowers the sum by the below count and raises it by the above count - a net decrease or no change; the symmetric argument rules out targets above the median. For an even count any value between the two middle elements is optimal, so either middle element works. Every term `abs(v - mid) / x` is an integer because all values share the remainder, and it is exactly the number of `x`-steps needed, so the sum is the minimum operation count.

## Complexity

- **Time:** $O(mn \log(mn))$ - dominated by sorting the $mn$ values.
- **Space:** $O(mn)$ - the flattened array.

## Edge cases

- One cell: already uniform, 0 operations.
- All cells equal: the middle is that value, cost 0.
- Mixed remainders, e.g. `[[1,2],[3,4]]` with `x = 2`: returns `-1`.
- Even number of cells: the upper middle is used; the cost equals the lower middle's.
- Large gaps: values are compared through their quotients, so the cost stays exact.
