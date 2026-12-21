We are given `n` equal-length strings standing for rows of a grid, and we may delete whole columns. A column must go if its letters are not in nondecreasing order from top to bottom; return how many columns have to be deleted. With at most 100 rows and 1000 columns the grid is only `10^5` characters, so the naive trap is not the cost - it is overthinking the interaction. Deleting a column never reorders the letters inside another column, so the columns are completely independent and one pass suffices.

## The key observation

A kept column must be sorted, and deleting an unsorted column is mandatory: no other deletion can fix the relative order of two rows within it. Conversely, deleting exactly the unsorted columns leaves every remaining column sorted. So the answer is simply the count of columns that are not nondecreasing.

## Approach

- Let `m` be the number of columns (length of `strs[0]`) and `n` the number of rows.
- For each column `j`, compare `strs[i][j]` with `strs[i-1][j]` for `i` from `1` to `n-1`.
- On the first inversion, count the column and break out of the row loop - there is no need to inspect the rest of that column.
- Return the count.

```text
ans = 0
for j in 0..m-1:
    for i in 1..n-1:
        if strs[i][j] < strs[i-1][j]:
            ans += 1
            break
return ans
```

Each column is counted once, and only if it contains some adjacent pair out of order. A column is sorted exactly when no adjacent pair is out of order, so the scan's test is exact. The lower bound is that every counted column is unsorted and therefore unusable, so any valid answer deletes at least `ans` columns. The upper bound is that deleting precisely those columns leaves all others sorted, so `ans` deletions are sufficient. The two bounds coincide, which proves optimality - and the implementation is just the counting scan.

## Complexity

- **Time:** `O(n * m)` - worst case every cell is inspected once; the early break only helps.
- **Space:** `O(1)` beyond the input.

## Edge cases

- A single row: no adjacent pair exists, every column is trivially sorted, answer `0`.
- A single column: the answer is `0` or `1` depending on that column.
- All rows identical: no inversions, answer `0`.
- Descending columns such as `["zyx","wvu","tsr"]`: all three columns are unsorted, answer `3`.
- Inversion only between the last two rows: still detected, since the scan covers every adjacent pair.
- Letters compare by ASCII, which matches lexicographic order for lowercase English.
