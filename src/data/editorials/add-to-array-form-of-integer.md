The array-form of an integer lists its digits from most to least significant. Given such an array `num` of up to $10^4$ digits and an integer `k` up to $10^4$, return the array-form of `num + k`. The length bound is the constraint that matters: converting `num` to a machine integer overflows in every reference language, so the addition must be done digit by digit. The reference folds `k` itself into the carry and walks from the least significant digit, so no separate carry variable is needed.

## Approach

- Start with `i` at the last digit of `num` and an empty output buffer.
- While `i >= 0` or `k > 0`: add `num[i]` to `k` when `i` is in range; split `k` with `divmod(k, 10)` into the new `k` (the carry) and the output digit; append the digit; decrement `i`.
- Reverse the buffer and return it.

```text
ans = []
i = len(num) - 1
while i >= 0 or k > 0:
    if i >= 0: k += num[i]
    k, digit = divmod(k, 10)
    ans.push(digit)
    i -= 1
return reverse(ans)
```

`k` plays the role of the running value to add at the current column: its low digit is the column sum's low digit and the quotient is the carry into the next column, which also still holds the unprocessed high digits of the original `k`. Since `k` starts at most $10^4$, the arithmetic never overflows.

The invariant at the top of each iteration is that `k` is the number still to be added at column `i` and that the buffer holds the lower-order digits of the result. Adding `num[i]`, taking the remainder modulo 10 gives the correct digit for that column, and the quotient is exactly the carry into the next column, so the invariant is restored. The loop ends when no column and no carry remain, so the reversed buffer is the array-form of `num + k`, with no leading zeros: the final appended digit is the last non-zero quotient, or the single digit of the result.

## Complexity

- **Time:** `O(n + log k)`, which is `O(n)` here - one iteration per digit or carry digit.
- **Space:** `O(1)` auxiliary besides the `O(n)` output.

## Edge cases

- A final carry extends the array: `[9, 9] + 1` gives `[1, 0, 0]`.
- `k` has more digits than `num`: `[0] + 10000` gives `[1, 0, 0, 0, 0]`.
- `num = [0]` represents zero, and the result is just the digits of `k`.
- Intermediate zeros inside the result are preserved, e.g. `[2, 1, 5] + 806` gives `[1, 0, 2, 1]`.
- `k = 0` (outside the stated constraints) still works: the loop runs once per remaining digit.
- Digits of `num` are single digits, so `k + num[i] <= 10009` before the split.
