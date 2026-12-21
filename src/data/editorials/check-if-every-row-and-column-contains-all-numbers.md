We are given an $n \times n$ matrix whose entries are guaranteed to lie in $[1, n]$, and must decide whether every row and every column contains all of $1..n$. The naive trap is to test membership directly - for each row and column, for each value, scanning it - which is $O(n^3)$, or to sort every row and column, which is $O(n^2 \log n)$. Neither is needed once you notice what the value range buys you.

## The key observation

A row has exactly $n$ entries and every entry is between 1 and $n$. By the pigeonhole principle, the row contains all $n$ values exactly when it contains no duplicate. The same holds for each column. So "is a permutation of $1..n$" reduces to "no repeats", which a boolean array checks in one linear scan.

## Approach

Use a `seen` array of size $n + 1$, reset between lines:

- For each row, mark `seen[x]`; if it was already true, return false.
- Then for each column $j$, reset and scan `matrix[i][j]` down the rows the same way.
- If nothing repeats, return true.

The Python reference is the compact version: it chains the rows with the transposed matrix (`zip(*matrix)`) and asks whether each line has $n$ distinct values. The JavaScript reference spells out the two nested loops with an explicit `vis` array.

```text
n = len(matrix)
seen = array of n + 1 booleans
for row in matrix:
    reset seen to false
    for x in row:
        if seen[x]: return false
        seen[x] = true
for j in 0 .. n - 1:
    reset seen to false
    for i in 0 .. n - 1:
        x = matrix[i][j]
        if seen[x]: return false
        seen[x] = true
return true
```

The invariant is that when a line finishes, `seen` marks exactly the values that line contains, and the check never lets a duplicate through. Because each line has length $n$ and values are confined to $1..n$, a line with no duplicate necessarily contains every value - so passing the duplicate check for all $2n$ lines is exactly the definition of valid. Conversely, a line missing some value must, by counting, repeat another, so a valid matrix can never be rejected.

## Complexity

- **Time:** $O(n^2)$ - every cell is visited twice (once as a row entry, once as a column entry).
- **Space:** $O(n)$ for the `seen` array.

## Edge cases

- $n = 1$: the only entry is 1 by the constraints, so the answer is true.
- A duplicate inside one row: rejected immediately.
- Rows all valid but a column repeats: rejected in the column phase.
- Values repeated across different rows: irrelevant - the check is per line.
