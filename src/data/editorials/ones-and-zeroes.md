Choose the largest subset of binary strings whose total zeros and ones stay within the budgets `m` and `n`. Up to 600 strings with budgets at most 100 make a three-dimensional dynamic program the natural fit. Naive traps are greedily taking short strings or the best zero/one ratio - neither is optimal - and sorting by length, since one long string using the scarce bit can beat two short ones.

## Approach

Let `f[i][j][k]` be the largest subset size using only the first `i` strings with at most `j` zeros and at most `k` ones.

- For string `i`, count `a` zeros and `b` ones.
- Either skip it: `f[i-1][j][k]`.
- Or take it when `j >= a` and `k >= b`: `f[i-1][j-a][k-b] + 1`.
- Keep the maximum. The answer is `f[S][m][n]`.

```text
f = zeros (S+1) x (m+1) x (n+1)
for i in 1..S:
    a, b = count0(strs[i-1]), count1(strs[i-1])
    for j in 0..m:
        for k in 0..n:
            f[i][j][k] = f[i-1][j][k]
            if j >= a and k >= b:
                f[i][j][k] = max(f[i][j][k], f[i-1][j-a][k-b] + 1)
return f[S][m][n]
```

Correctness follows by induction on `i`. Any subset of the first `i` strings either excludes string `i`, which is bounded by `f[i-1][j][k]`, or includes it; removing string `i` leaves a valid subset of the first `i-1` within budgets `j-a` and `k-b`, so its size is at most `f[i-1][j-a][k-b] + 1`. Both cases are considered, so each entry is exactly the optimum. The base row `f[0]` is zero for every budget.

## Complexity

- **Time:** `O(S * m * n)` - every state does constant work.
- **Space:** `O(S * m * n)` for the full table; the `i` dimension can be rolled to `O(m*n)` because row `i` only reads row `i-1`.

## Edge cases

- A string needing more zeros or ones than the budget: only the skip transition applies.
- `m = n = 1` with `["10"]`: answer 1; with `["0","1"]`: answer 2.
- All strings fit: the answer is the number of strings.
- Duplicate zero/one counts: each string is still a separate item, so multiplicities matter.
- Very long strings: counted once and then only compared against the budgets.
- Strings of only zeros or only ones: only one of the two counters is consumed.
