You are given `num <= 1000` and must count the positive integers up to it whose digit sum is even. The constraint is the whole story: at most 1000 numbers of at most 4 digits, so roughly 4000 digit operations - any correct enumeration is instant. The naive traps are forgetting that single-digit numbers count (`2` has digit sum 2) and mutating the loop variable while summing digits, which loses the loop bound.

## Approach

For every `x` from 1 to `num`, compute its digit sum in a copy and increment the answer when the sum is even.

```text
ans = 0
for x from 1 to num:
    s = 0
    y = x
    while y > 0:
        s += y % 10
        y //= 10
    if s % 2 == 0:
        ans += 1
return ans
```

Correctness is direct: the loop visits every positive integer at most `num` exactly once, the inner loop computes exactly the digit sum (each digit is `y % 10` and is stripped by `y //= 10`), and the counter increments exactly for those with an even sum. So `ans` is the required count.

## Complexity

- **Time:** `O(num * log10(num))` - at most 1000 numbers times 4 digits.
- **Space:** `O(1)`.

For much larger `num` the enumeration would have to be replaced by digit DP. A closed form also exists for this exact count: `floor(num / 2)`, minus one when `num` is even and its own digit sum is odd.

## Edge cases

- `num = 1`: no number has an even digit sum, returns 0.
- `num = 2`: returns 1 (only 2).
- `num = 4`: returns 2 (2 and 4).
- `num = 10`: returns 4 (2, 4, 6, 8) - 10 itself has digit sum 1.
- `num = 11`: returns 5 - 11 has digit sum 2.
- `num = 30`: returns 14.
- A multiple of 10 is not automatically even-summed; the digits decide.
