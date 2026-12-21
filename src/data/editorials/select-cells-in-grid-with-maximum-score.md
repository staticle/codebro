Choose cells from a grid so that no two share a row and no two share a value, maximizing the sum. With `m, n <= 10` and values `<= 100`, the naive traps are greedily taking each row's best value (rows may compete for the same value) and enumerating cell subsets (up to `2^100`). The small dimensions point at a bitmask over rows, and the uniqueness rule points at processing values rather than cells.

## The key observation

Uniqueness is a property of values, not positions: each value can be used at most once, in at most one row. Group the input by value - `rows[v]` is the set of rows containing `v` - and process values in increasing order. The only state needed is which rows are still available, a mask with at most `2^10 = 1024` possibilities.

## Approach

Let `f[i][j]` be the best score using only values `<= i` with `j` the set of rows still free. Skipping value `i` gives `f[i][j] = f[i-1][j]`. Using it in row `k` (bit `k` set in `j`) gives `f[i][j] = max(f[i][j], f[i-1][j ^ (1 << k)] + i)`. The answer is `f[maxValue][full mask]`: initially every row is available.

```text
rows[v] = set of rows containing v, for each v
f = (maxValue + 1) x 2^m, zeroed
for i = 1 to maxValue:
    for j = 0 to 2^m - 1:
        f[i][j] = f[i-1][j]
        for k in rows[i]:
            if j has bit k:
                f[i][j] = max(f[i][j], f[i-1][j xor (1 << k)] + i)
return f[maxValue][2^m - 1]
```

The invariant is that `f[i][j]` is the maximum sum of a selection of distinct values from `{1..i}`, each placed in a distinct row, all drawn from the available rows `j`. Every selection either avoids value `i` or uses it once in one of its rows, so the two transitions cover all possibilities; induction on `i` proves the table exact. Since the full mask means all rows are available, the final entry is the global optimum with no extra bookkeeping.

## Complexity

- **Time:** `O(V * 2^m * m)` with `V <= 100` and `m <= 10` - about one million steps.
- **Space:** `O(V * 2^m)` as stored; keeping only the previous layer reduces it to `O(2^m)`.

## Edge cases

- A single row: the answer is its largest value, since only one cell can be chosen.
- A single column: cells compete only by value, and repeated values across rows are handled by the DP.
- All cells equal: only one can be selected, so the answer is that value.
- The same value twice in one row: the set of rows deduplicates it.
- A value present in every row: it is still usable only once.
- `1 x 1` grid: the answer is the only cell.
- The maximum score is at most `10 * 100 = 1000`.
