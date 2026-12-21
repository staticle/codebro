Count the colorings of an $n \times 3$ grid with three colors such that horizontally and vertically adjacent cells differ, modulo $10^9+7$, for $n \le 5000$.

The naive trap is enumerating colorings - $3^{3n}$ is astronomical - or writing a DP over all $3^3 = 27$ row patterns with all 27 transitions per row. The second is correct and fast enough, but it does unnecessary work: by symmetry, only two kinds of rows exist.

## The key observation

In a row of three cells with adjacent cells different, either the first and third cells share a color - pattern $ABA$, $3 \cdot 2 = 6$ colorings - or all three differ - pattern $ABC$, $3 \cdot 2 \cdot 1 = 6$ colorings. Which specific colors are used does not matter for the next row, only the shape, because colors can be renamed. Counting legal successors gives:

- from $ABA$: 3 rows of shape $ABA$, 2 of shape $ABC$.
- from $ABC$: 2 rows of shape $ABA$, 2 of shape $ABC$.

For example, with $ABA = [1,2,1]$, the next $ABA$ row $[x,y,x]$ needs $x \ne 1$, $y \ne 2$, $x \ne y$: choosing $x=2$ gives 2 values of $y$, choosing $x=3$ gives 1, total 3.

## Approach

Track two counts: $f_0$ for colorings of the processed rows ending in $ABA$, $f_1$ ending in $ABC$. Both start at 6 for one row. Each new row applies the transition counts, and the answer is their sum.

```text
mod = 10^9 + 7
f0 = f1 = 6
repeat n-1 times:
    g0 = (3*f0 + 2*f1) mod
    g1 = (2*f0 + 2*f1) mod
    f0, f1 = g0, g1
return (f0 + f1) mod
```

The invariant is that $f_0, f_1$ count valid colorings of the first $t$ rows ending in each shape. The base case is direct: 6 colorings of each shape for one row. In the transition, a coloring ending in a given shape has exactly the listed number of legal next rows of each shape, and that number is independent of the actual colors by renaming symmetry, so multiplying and summing over the previous shape counts every coloring exactly once. Induction gives the invariant for every $t$, and the answer sums both possible last shapes.

## Complexity

- Time: $O(n)$ - one constant-work iteration per extra row.
- Space: $O(1)$ - four counters.

## Edge cases

- $n = 1$ - 12, the two shapes' six colorings each.
- $n = 2$ - 54; the recurrence gives $f_0=30$, $f_1=24$.
- Large $n$ - values are reduced every iteration, so no overflow.
- $n = 5000$ - finishes instantly and matches the sample `30228214`.
