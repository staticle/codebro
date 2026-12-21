An integer is called a Harshad number when it is divisible by the sum of its digits. Given `x` (here `1 <= x <= 100`), return that digit sum if `x` is Harshad, otherwise `-1`. The task is small, but the naive trap is to reach for string conversion: it works, yet it allocates and parses for something arithmetic does directly, and the arithmetic version generalizes to any size of integer.

## Approach

Compute the digit sum by peeling off the last digit: `y % 10` is the current last digit and `y // 10` drops it. Accumulate until `y` becomes zero, then test `x % s == 0` and return `s` or `-1`. Because `x >= 1`, the sum is at least `1`, so the modulo is always safe.

```text
s = 0
y = x
while y > 0:
    s += y mod 10
    y = y div 10
return x mod s == 0 ? s : -1
```

The loop invariant is that `s` is the sum of the digits already removed and `y` is the number formed by the digits not yet processed, so at termination `y = 0` and `s` is exactly the digit sum of `x`. The final test is the definition of a Harshad number, and returning `s` (not `x`) matches the required output.

## Complexity

- **Time:** `O(log10 x)` - one iteration per digit of `x`.
- **Space:** `O(1)` - two integers.

## Edge cases

- Single digit (`1..9`): the digit sum is the number itself, so the answer is the digit.
- Powers of ten (`10`, `100`): the digit sum is `1` and every integer is divisible by `1`, so they return `1`.
- `x = 18`: digits sum to `9` and `18 % 9 == 0`, so the answer is `9`.
- `x = 23`: digits sum to `5` and `23 % 5 != 0`, so the answer is `-1`.
- The digit sum is never zero for `x >= 1`, so no division-by-zero guard is needed.
