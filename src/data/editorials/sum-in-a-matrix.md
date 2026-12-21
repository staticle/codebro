Every round removes the largest value from each row and adds the largest of those removals to the score, until the matrix is empty. The matrix is rectangular with `n` columns, so every row loses exactly one element per round and there are exactly `n` rounds. The naive trap is simulating the process with one max-heap per row: correct, but verbose, and it hides the fact that the order of removals inside a row is irrelevant. With `m ≤ 300` rows and `n ≤ 500` columns, sorting is the whole solution.

## The key observation

Sort every row ascending. In round `t` (0-indexed) each row gives up its `t`-th largest element, which now sits at column `n - 1 - t`. Re-index columns by `j = n - 1 - t`: the contribution of round `t` is `max over rows of row[j]`, and summing over `j` sums over all rounds. So the score is simply the sum of column maxima after sorting each row.

## Approach

- Sort each row in place, ascending.
- For each column `j`, take the maximum over all rows.
- Accumulate those maxima.

```text
for row in nums:
    sort row ascending

score = 0
for j in 0 .. n - 1:
    score += max(row[j] for row in nums)
return score
```

After `t` rounds, each row has had exactly its `t` largest elements removed, and sorting does not change which elements remain - only their positions. The element removed from a row in round `t` is therefore `row[n - 1 - t]`, and the value added that round is the maximum of that column. The loop visits every round exactly once, in reverse column order, and the total is a sum, so the order of accumulation does not matter. Ties are harmless: when a row has several equal maxima, either may be removed, and the column maximum is the same.

## Complexity

- **Time:** `O(m · n log n)` - sorting each of `m` rows of length `n`, then an `O(m · n)` column scan.
- **Space:** `O(1)` auxiliary beyond the input - rows are sorted in place; only the sort's own stack is used.

## Edge cases

- A single cell `[[1]]` returns `1`.
- One row: the score is the sum of that row, since each round adds its largest remaining element.
- Ties inside a row, e.g. `[6, 6, 2]`: either `6` may be removed first; the column maxima are unaffected.
- All-zero rows return `0`.
- Values are non-negative, so initializing a running maximum at `0` is safe (the reference relies on this).
- Many rows and few columns: each round still adds exactly one value.
