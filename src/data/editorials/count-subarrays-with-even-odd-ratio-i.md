Count subarrays where the number of even elements `x` and odd elements `y` satisfy `y > 0` and `x / y <= a / b`, compared as exact rationals. Here `n <= 1000`, so the `O(n^2)` double loop is the intended solution - this is the easy half of the problem pair. The trap is doing the comparison in floating point: the statement demands exact rational comparison, and `x / y <= a / b` can drift on tie cases.

## Approach

- Fix the left endpoint `i` and extend the right endpoint `j` forward, maintaining `y`, the count of odd elements in `nums[i..j]`.
- Derive `x = j - i + 1 - y` rather than counting evens separately.
- A subarray is valid when `y > 0` and `x / y <= a / b`; cross-multiply to `x * b <= a * y` to keep everything in exact integer arithmetic.

```text
ans = 0
for i in 0 to n - 1:
    y = 0
    for j in i to n - 1:
        y += nums[j] % 2
        x = j - i + 1 - y
        if y > 0 and x * b <= a * y:
            ans += 1
return ans
```

Every subarray is generated exactly once - each is the pair `(i, j)` for its own endpoints - and the inner loop only extends, so `y` and `x` are always the true counts of the current window. The validity test is the definition rewritten: since `y > 0` and `b > 0`, multiplying `x / y <= a / b` by `y * b` preserves the inequality, giving the equivalent integer condition `x * b <= a * y`. No subarray is missed or double-counted, so the accumulator equals the answer.

## Complexity

- **Time:** `O(n^2)` - about `5 * 10^5` window steps at `n = 1000`.
- **Space:** `O(1)` beyond the input.

## Edge cases

- All-odd array: `x = 0` everywhere, so every subarray with `y > 0` is valid.
- All-even array: `y` stays `0` and the answer is `0`.
- A very large `a / b` ratio: most subarrays pass the test.
- A ratio of `0` (`a` minimal, evens present): only all-odd subarrays count.
- Single-element arrays: valid exactly when the element is odd.