We have `n` coins and build rows of `1, 2, 3, ...` coins; the last row may be incomplete. We return how many rows are complete. The constraint that matters is `n` up to `2^31 - 1`: a loop that subtracts `1, 2, 3, ...` does at most about `65,536` iterations, which is survivable, but the tempting traps are off-by-one errors (counting the incomplete row) and overflow when checking `k(k+1)/2 <= n` with 32-bit arithmetic. The reference solution avoids both by solving the inequality in closed form.

## Approach

After `k` complete rows we have used `k(k+1)/2` coins, so the answer is the largest `k` with `k(k+1)/2 <= n`. Rearranging:

$k^2 + k - 2n \le 0$

The positive root of $k^2 + k - 2n = 0$ is

$k = \frac{-1 + \sqrt{1 + 8n}}{2} = \sqrt{2}\sqrt{n + \tfrac{1}{8}} - \tfrac{1}{2}$

Since the quadratic opens upward, every `k` at or below the root satisfies the inequality, so the answer is the floor of that root. The reference computes exactly `int(sqrt(2) * sqrt(n + 0.125) - 0.5)` using double precision, which is comfortably exact for `n < 2^31` (the result is below `65,536`, far from double's precision limit).

```text
return floor(sqrt(2) * sqrt(n + 0.125) - 0.5)
```

Why it is correct: the number of complete rows is by definition the maximum `k` with `k(k+1)/2 <= n`. The expression is the positive root of the corresponding quadratic, and the inequality holds exactly for `k` up to that root, so flooring it yields that maximum. The incomplete row, if any, uses the leftover coins and is never counted.

## Complexity

- **Time:** `O(1)` - two square roots and arithmetic.
- **Space:** `O(1)`.

## Edge cases

- `n = 1`: root is `1`, one complete row.
- `n = 2`: root is about `1.56`, floor `1` - the second row is incomplete.
- `n = 5` and `n = 8`: return `2` and `3`.
- Perfect triangular numbers (`n = 6`, `k = 3`): the root is exactly `3`, and the floor keeps it.
- Largest input `n = 2^31 - 1`: `65535` complete rows, since `65535 * 65536 / 2 = 2147450880` fits while the next row does not - the closed form handles this without overflow.
- A loop-based or binary-search version must compare `k(k+1)/2` in 64-bit arithmetic, because `k * (k + 1)` overflows 32 bits near the limit.
