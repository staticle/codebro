We have `n` strings of the same length and may delete any set of columns from all strings at once. After deletion, the array of strings must be lexicographically non-decreasing: `strs[0] <= strs[1] <= ... <= strs[n-1]`. Return the minimum number of deleted columns. This is about ordering the rows relative to each other, not about sorting each row - that is the sibling problem. The naive trap is to delete every column that looks unsorted: a column with a descent between some pair may still be kept if an earlier column already made that pair strictly increasing, and deleting it unnecessarily could cost a column that later resolves other pairs.

## The key observation

For an adjacent pair of rows `(i, i+1)`, once some kept column has `strs[i][j] < strs[i+1][j]`, the pair is permanently ordered and no later column can break it. Until then the pair is unresolved, and its first kept difference decides the comparison. A descent in the current column between an unresolved pair is fatal if the column is kept, because it would be that pair's first difference.

## Approach

Maintain `st[i]`, a boolean saying the pair `(i, i+1)` is already strictly ordered by some earlier kept column. Scan columns left to right:

- Check every unresolved pair in this column. If any has `strs[i][j] > strs[i+1][j]`, the column must be deleted: increment the answer and move on.
- Otherwise keep the column. For every unresolved pair with `strs[i][j] < strs[i+1][j]`, mark `st[i] = true`. Pairs with equal characters stay unresolved.

```text
st = [false] * (n - 1)
ans = 0
for j in 0 .. m - 1:
    must_delete = false
    for i in 0 .. n - 2:
        if not st[i] and strs[i][j] > strs[i+1][j]:
            must_delete = true
            break
    if must_delete:
        ans += 1
    else:
        for i in 0 .. n - 2:
            if not st[i] and strs[i][j] < strs[i+1][j]:
                st[i] = true
return ans
```

## Correctness

A kept column is safe exactly when it does not create a descent for an unresolved pair: for resolved pairs the earlier smaller character already settles the order no matter what this column holds. So whenever the check fires, deleting the column is forced - keeping it would make that pair out of order forever, since the first difference would be a descent. When the check passes, keeping is never worse than deleting: the column adds no violation and can only resolve more pairs, which makes future columns safer. A greedy exchange argument then shows minimality: any solution must delete every column our algorithm deletes up to that point, and our algorithm deletes nothing else, so it deletes the minimum. At the end, unresolved pairs are equal in every kept column and hence still ordered.

## Complexity

- **Time:** `O(n · m)` - each column is scanned at most twice over `n - 1` pairs.
- **Space:** `O(n)` for the resolved-pair flags.

## Edge cases

- Already sorted rows: no column is ever forced, answer 0.
- A single row: there are no adjacent pairs, so no column is ever deleted, answer 0.
- `["ca","bb","ac"]`: the first column has `c > b` unresolved, so it is deleted; the remaining rows `a, b, c` are sorted, answer 1.
- Identical strings: every column is kept, and no pair ever resolves - still correct, since equal rows are ordered.
- A column that is equal everywhere: kept, resolves nothing.
- Rows that first differ in the last column: the earlier equal columns are all kept, and only the final descent matters.
