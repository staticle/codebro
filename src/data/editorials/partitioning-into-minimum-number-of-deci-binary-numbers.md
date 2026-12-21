Given a decimal integer as a string `n`, find the smallest count of positive deci-binary numbers (digits only `0` or `1`, no leading zeros) that sum to `n`. Since `n` can have $10^5$ digits, any approach that manipulates the integer value, or that greedily subtracts the largest deci-binary number that fits, is either impossible or far too slow. The reference collapses the whole problem to a one-line scan.

## The key observation

Let $m$ be the largest digit of `n`. The answer is exactly $m$.

For the lower bound, suppose `n` is the sum of $k$ deci-binary numbers. Add them column by column from the least significant digit. Each column's raw sum is at most $k$, since each summand contributes at most one. If $k \le 9$, no column can ever generate a carry: the least significant column starts with carry $0$ and raw sum at most $k \le 9$, so it produces none, and inductively no later column does either. Hence every digit of `n` equals a raw column sum and is at most $k$. Since $m \le 9$, any $k < m$ falls in this carry-free regime and is impossible, so $k \ge m$.

For the upper bound, build $m$ numbers: the $t$-th number (for $t = 1..m$) has a `1` in position $i$ exactly when digit $n_i \ge t$, and `0` otherwise. Column $i$ then contains exactly $n_i$ ones across the $m$ numbers, so they sum to `n`. Each constructed number is positive (some digit of `n` is at least $t$), and its digits are only `0` and `1`; dropping any leading zeros leaves a deci-binary number with the same value. Hence $m$ deci-binary numbers suffice.

## Approach

Scan the string once, tracking the maximum character, and return its integer value. Since digits are single characters, comparing them as characters gives the same order as comparing their values.

```text
m = '0'
for ch in n:
    m = max(m, ch)
return int(m)
```

## Correctness

The lower-bound argument shows no representation with fewer than $m$ deci-binary numbers exists, and the explicit construction shows $m$ suffice. So the minimum is exactly the maximum digit, and the scan computes it.

## Complexity

- **Time:** $O(L)$ - one pass over the $L$ digits of the string.
- **Space:** $O(1)$ - a single character of state.

## Edge cases

- `n = "10"`: the answer is 1, because `10` itself is deci-binary.
- `n = "1"`: one number suffices.
- A digit `0` in the middle never raises the maximum, matching the fact that it needs no ones in that column.
- All digits equal to `d`: exactly `d` numbers, each obtained by replacing every nonzero digit of `n` with `1`.
- `n` with a `9`: the answer is at most 9, the largest possible count.
