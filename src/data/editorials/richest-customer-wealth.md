`accounts` is a grid where row $i$ lists customer $i$'s balance in each bank, and a customer's wealth is the sum of their row. Return the largest wealth in the grid. The naive traps are taking the maximum single account - a customer with many modest accounts can beat one big account - or comparing banks column by column, since wealth is per customer, not per bank. The grid is already grouped by customer, so summing rows is the direct reading of the definition; a column-major pass would need an accumulator array. With $m, n \le 50$ there is plenty of room for the straightforward scan.

## Approach

1. Keep a running `best`, starting at 0.
2. For each row, accumulate its entries into `total`.
3. Update `best = max(best, total)`.
4. Return `best`.

```text
maximumWealth(accounts):
    best = 0
    for row in accounts:
        total = 0
        for v in row:
            total += v
        best = max(best, total)
    return best
```

By induction over the rows processed, `best` equals the maximum wealth among them: the base case is the empty set with 0, and each step folds in the next customer's total, which is exactly the sum of all their accounts. When every row has been processed, `best` is the maximum over all customers, which is the definition of the richest customer's wealth. The accumulation within a row is order-independent, so the scan adds nothing beyond the definition.

## Complexity

- **Time:** $O(m \cdot n)$ - every account is added once.
- **Space:** $O(1)$ beyond the input.

## Edge cases

- One customer, one bank: the answer is that single value.
- One customer, many banks: the row sum.
- All customers equally rich: any row gives the maximum.
- Ties between different rows: `max` keeps the same value, no special handling.
- Values are positive per the constraints, so initializing `best` to 0 is safe; with possible negative accounts it should start at $-\infty$.
- A customer with one huge account loses to one with several medium accounts whenever the latter's total is larger - which is exactly why per-row sums are compared instead of individual entries.
