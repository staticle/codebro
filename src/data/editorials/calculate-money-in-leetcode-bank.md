Deposits follow a weekly pattern: week `w` (0-indexed) starts with `w+1` on Monday and rises by one each day, so day `d` (0-indexed) deposits `floor(d/7) + (d mod 7) + 1`. We need the total after the first `n` days. Since $n \le 1000$, a day-by-day loop is perfectly acceptable; the trap is off-by-one indexing - day 8 deposits 2, not 8 - and the reference solution avoids it by summing two arithmetic series in $O(1)$.

## Approach

Let `k = n // 7` complete weeks and `b = n % 7` leftover days.

- Week `w` totals $(w+1) + \dots + (w+7) = 7w + 28$.
- Complete weeks: $\sum_{w=0}^{k-1}(7w+28) = 28k + 7k(k-1)/2$, which the code writes as `(28 + 28 + 7*(k-1)) * k / 2`.
- Leftover days are the first `b` days of week `k`: $(k+1) + \dots + (k+b) = b(2k+b+1)/2$, written as `((k+1) + (k+b)) * b / 2`.
- Return the two sums added.

```text
k = n // 7
b = n % 7
full = (28 + 28 + 7*(k - 1)) * k / 2
rest = ((k + 1) + (k + b)) * b / 2
return full + rest
```

Every day `d < 7k` belongs to exactly one complete week `w = floor(d/7)` and deposits `w + (d mod 7) + 1`; grouping by week gives the series `7w + 28`. The remaining `b` days are exactly days `7k` through `7k+b-1`, whose deposits are the consecutive integers `k+1` through `k+b`. Both expressions are the standard formula `(first + last) * count / 2` for a run of consecutive integers. The two groups partition the first `n` days, so the total is exact, and the halving never truncates: `k(k+7)` is even, and `b(2k+b+1)` is even because one of `b` and `2k+b+1` is even.

## Complexity

- **Time:** $O(1)$ - a division, a modulo and a handful of arithmetic operations.
- **Space:** $O(1)$.

## Edge cases

- `n = 1` gives 1; `n = 7` gives 28.
- `n = 8` gives 29 - the new week restarts at 2.
- `n = 10` gives 37 and `n = 20` gives 96, matching the examples.
- `n` a multiple of 7: `b = 0`, so the partial-week sum is 0.
- `n = 1000`: `k = 142`, `b = 6`, total 74926 - comfortably within 32-bit range.
