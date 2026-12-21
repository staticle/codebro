An integer is called good when the sum of the squares of its digits minus the sum of its digits is at least 50. With `n <= 10^9` there are at most 10 digits, so the problem is trivially small; the only trap is overbuilding it — converting to a string and computing two separate sums works, but both totals fold into a single pass, and the reference solution does exactly that.

## The key observation

For a single digit `d`, its contribution to `squareSum - digitSum` is `d^2 - d = d(d-1)`. So there is no need to accumulate two totals or materialize the digits: one accumulator suffices, adding `x * (x - 1)` for each digit extracted from `n`.

## Approach

Peel digits off `n` with `% 10` and integer division by 10, accumulate `x * (x - 1)` per digit, and compare the total against 50.

```text
s = 0
while n > 0:
    x = n % 10
    s += x * (x - 1)
    n = n / 10
return s >= 50
```

Correctness: `squareSum - digitSum` equals the sum of `d^2 - d` over all digits of `n`, and the loop visits each digit exactly once — `n` is positive and strictly decreases toward 0 — so `s` equals the defined quantity exactly when the loop ends, and the comparison decides goodness. Every digit contributes `d(d-1) >= 0`, so the accumulator only grows as digits are consumed; the verdict depends solely on the final total, not on digit order or on any intermediate threshold.

## Complexity

- **Time:** `O(log n)` — at most 10 iterations for `n <= 10^9`.
- **Space:** `O(1)`; no string conversion or digit array is needed.

## Edge cases

- Single-digit `n`: the contribution is `d(d-1)`; 9 gives 72 and 8 gives 56 (both good), while 7 gives 42 (not good).
- Zeros contribute 0 and never change the verdict; `n = 1000` totals 0 and is not good.
- `n = 10^9`: digits are 1 followed by nine 0s, total 0, not good.
- The loop condition `n > 0` is safe because the constraint guarantees `n >= 1`; no zero case exists.
- Digits are extracted least-significant first; irrelevant since the sum is order-independent.
