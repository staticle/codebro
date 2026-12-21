Given a binary matrix, you may permute its columns globally and then want the largest all-ones submatrix. The naive traps are searching column permutations (there are $n!$), assuming rows can also be reordered (they cannot), or using whole-column sums once - a column's useful height depends on which row is the bottom of the submatrix, so a single sum per column is both wrong and wasteful.

## The key observation

Fix the bottom row of the desired submatrix. For each column $j$, let $h_j$ be the number of consecutive ones ending at that row. If $w$ columns have height at least $h$, we can place those $w$ columns side by side - column order is free - and take the bottom $h$ rows of each, giving an all-ones $h \times w$ submatrix. So for each bottom row, after sorting its heights descending, the best area with height at least `row[j]` is `(j + 1) * row[j]`, and the answer is the maximum over all rows and $j$.

## Approach

- Turn the matrix into heights in place: for every row $i \ge 1$ and column $j$, if `matrix[i][j]` is 1, set it to `matrix[i-1][j] + 1`; zeros stay 0 and reset the run.
- For each row, sort it in descending order.
- For each position $j$ (0-based), update the answer with `(j + 1) * row[j]`.
- Return the best area.

```text
for i in 1 .. m-1:
    for j in 0 .. n-1:
        if matrix[i][j] != 0:
            matrix[i][j] = matrix[i-1][j] + 1

ans = 0
for row in matrix:
    sort row descending
    for j in 0 .. n-1:
        ans = max(ans, (j + 1) * row[j])
return ans
```

For a fixed bottom row and sorted heights, the first $j+1$ columns all have height at least `row[j]`, so an area of `(j + 1) * row[j]` is achievable after rearrangement. Conversely, take any all-ones submatrix whose bottom row is $i$, with height $h$ and width $w$: each of its $w$ columns has height at least $h$ at row $i$, so in the sorted row, `row[w-1] >= h`, and the scan considers $j = w-1$ with `w * row[w-1] >= w * h`. Thus no submatrix beats the per-row maximum, and the maximum over rows covers every possible bottom row. Heights are correct because a column's run ending at row $i$ is exactly one more than its run ending at $i-1$ when the cell is 1, and 0 otherwise.

## Complexity

- **Time:** $O(m n \log n)$ - building heights is $O(m n)$, and each of the $m$ rows is sorted.
- **Space:** $O(1)$ extra beyond the input, which is modified in place (a copy of a row would cost $O(n)$).

## Edge cases

- All zeros: every height is 0, answer 0.
- One row: the answer is the number of ones, since all ones columns can be grouped.
- One column: the answer is the longest vertical run of ones.
- A zero inside a column: it resets that column's height, so runs never bridge a gap.
- Isolated tall column surrounded by short ones: sorting puts it first, area `height * 1`.
- Rearranging columns cannot create ones, only align existing runs.
