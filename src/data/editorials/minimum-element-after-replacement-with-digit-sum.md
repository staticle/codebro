Replace every number in `nums` by the sum of its digits, then return the smallest resulting value. `nums` has at most 100 entries, each at most `10^4`, so the whole replacement fits comfortably in `O(n * digits)`. The trap is taking the minimum of the original array first and summing its digits afterwards: digit sums are not monotone in the number, so the smallest input need not produce the smallest output - `[9, 10]` has minimum 9 in the input but the answer is 1 from `10`.

## Approach

For each number, extract digits with `% 10` and `/= 10`, accumulate them, and keep a running minimum. The reference initializes the answer to `100` - greater than any possible digit sum here, since even `9999` gives 36 - and updates it with `min(ans, digit_sum(x))`. The Python reference writes the same idea declaratively as `min(sum(int(b) for b in str(x)) for x in nums)`; the other languages use the arithmetic loop.

```text
ans = 100
for x in nums:
    y = 0
    while x > 0:
        y += x % 10
        x //= 10
    ans = min(ans, y)
return ans
```

The invariant is that `y` is exactly the digit sum of the original `x`: each iteration strips the last digit and adds it, and the loop ends when no digits remain. `ans` is the minimum over all processed elements, so after the last element it is the minimum digit sum of the whole array, which is the required result. Nothing depends on position or order, so processing left to right is sufficient.

## Complexity

- **Time:** `O(n * log10 M)` - at most four digits per number for `M = 10^4`; here effectively `O(n)`.
- **Space:** `O(1)` - a few integers, no auxiliary array.

## Edge cases

- `10^4` itself: digits `1, 0, 0, 0, 0`, sum 1 - the smallest possible value.
- Single element: the answer is that element's digit sum.
- `[9, 10]`: returns 1, confirming that a min-first strategy would be wrong.
- Numbers with zeros inside (`[101, 20]`): digit sums are 2 and 2, answer 2.
- The `x > 0` loop works because every `nums[i] >= 1`; a 0 would need a special case to return 0.
