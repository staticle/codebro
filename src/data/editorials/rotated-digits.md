A number is *good* if every digit can be rotated 180 degrees and the resulting number is valid and different from the original. The rotation table is: `0, 1, 8` map to themselves; `2` and `5` swap; `6` and `9` swap; `3`, `4` and `7` become invalid. With `n <= 10^4` there are only ten thousand candidates, so checking each number digit by digit is already fast enough. The naive traps are to call a number good because it contains a rotatable digit (an invalid digit like `3` poisons the whole number), or to compare against the reversed string - the reference solution maps each digit to its rotation in place and compares numeric values, so `10` maps to `10` and is not good, matching the statement's example.

## Approach

Use the table `d = [0, 1, 5, -1, -1, 2, 9, -1, 8, 6]`, where `-1` marks a digit that cannot be rotated. For each `x` in `[1, n]`:

- Build the rotated value `y` digit by digit from the least significant digit, multiplying the already-built part by the place value `k`.
- If any digit maps to `-1`, reject `x`.
- Accept `x` if `y != x`.

```text
d = [0, 1, 5, -1, -1, 2, 9, -1, 8, 6]
count = 0
for x in 1..n:
    y = 0
    k = 1
    t = x
    valid = true
    while t > 0:
        v = t mod 10
        if d[v] == -1: valid = false; break
        y = d[v] * k + y
        k = k * 10
        t = t div 10
    if valid and y != x: count += 1
return count
```

`y` is exactly the number obtained by replacing every digit of `x` with its rotation, at the same position - the least significant digit stays least significant because `k` grows in step with the digit position. A number with an invalid digit has no rotation at all, so it is rejected outright. When all digits are valid, `y != x` happens exactly when at least one digit is `2`, `5`, `6` or `9`, since `0`, `1` and `8` are the only fixed points. Each `x` is checked independently, so the count is exact.

## Complexity

- **Time:** $O(n \log n)$ - for each of `n` numbers, one pass over its at most five digits.
- **Space:** $O(1)$ - the table and a few integers.

## Edge cases

- `n = 1`: no good numbers, answer 0.
- Any number containing `3`, `4` or `7`: invalid, never counted.
- `10`: rotates to `10`, not good; `20` rotates to `50` and is good.
- Numbers made only of `0`, `1`, `8`: unchanged by rotation, never good.
- The leading digit always rotates to a nonzero digit, so the rotated number keeps the same length.
