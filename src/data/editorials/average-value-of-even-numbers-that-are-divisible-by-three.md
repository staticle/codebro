Given an array of positive integers, return the average of the elements that are both even and divisible by three, rounded down, or `0` when there are none. The only real trap is arithmetic: a floating-point average followed by rounding can disagree with the required floor on large sums, and dividing by zero when nothing qualifies crashes.

## The key observation

An integer is divisible by $2$ and by $3$ exactly when it is divisible by $6$, since $2$ and $3$ are coprime. So the filter is a single modulo test, `x % 6 == 0`.

## Approach

Accumulate the sum and count of qualifying numbers in one pass. Return `0` for an empty selection, otherwise the integer division of the sum by the count - which is exactly the floor, because both operands are non-negative.

```text
sum = 0
count = 0
for x in nums:
    if x mod 6 == 0:
        sum += x
        count += 1
return 0 if count == 0 else sum / count
```

Each element contributes to the sum exactly when it satisfies the condition, so after the loop `sum` is the sum of all even multiples of three and `count` is how many there are. Integer division floors for non-negative values, matching the definition of the average rounded down. Returning `0` for `count == 0` follows the statement's example - no qualifying number means no average to report.

## Complexity

- **Time:** $O(n)$ - one pass.
- **Space:** $O(1)$.

## Edge cases

- No qualifying numbers: `0`, never a division by zero.
- One qualifying number: the average is the number itself.
- Sum not divisible by the count: integer division truncates, e.g. `(6 + 6 + 6 + 12) / 4 = 7` (the exact average is `7.5`).
- All numbers qualify: the average of the whole array.
- Odd multiples of three and even non-multiples of three are excluded by the single modulo test.
