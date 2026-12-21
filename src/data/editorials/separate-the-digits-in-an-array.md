Each positive integer in `nums` must be expanded into its decimal digits, and all expansions concatenated in the original array order. The output length is the total digit count, at most about $6 \cdot 1000$ given `nums[i] <= 10^5`, so the only real concerns are preserving order (most significant digit first) and keeping interior and trailing zeros. A string conversion followed by character parsing is the usual shortcut; the reference does it arithmetically - the same work without allocating strings.

## Approach

- For each number `x`, peel digits off the least significant end with `x % 10` and `x //= 10`, collecting them into a temporary list.
- The temporary list holds the digits reversed (least significant first); pop it into the answer to emit them most significant first.
- Continue with the next number to preserve the required order.

```text
ans = []
for x in nums:
    t = []
    while x > 0:
        t.append(x % 10)
        x = x // 10
    while t is not empty:
        ans.append(t.pop())
return ans
```

`x % 10` is exactly the last decimal digit and `x // 10` removes it, so the loop emits exactly the digits of `x`, in reverse. Popping the temporary stack reverses them back into decimal order. Concatenating per-number blocks in input order gives precisely the required output. Note the loop condition is `x > 0`, not "digit is nonzero", so zeros are never dropped.

## Complexity

- **Time:** $O(D)$ where $D$ is the total number of digits - each digit is pushed and popped once.
- **Space:** $O(D)$ for the output, plus $O(6)$ for the temporary list.

## Edge cases

- Single-digit numbers: appended unchanged.
- Numbers containing zeros, e.g. `10921`: zeros are preserved in place.
- Trailing zeros, e.g. `100`: yields `[1, 0, 0]`, because the loop runs until `x` is exhausted.
- `nums[i] = 10^5`: the maximum, six digits.
- Multiple numbers: blocks appear in input order.
- Positive integers only, so there is no sign to handle.
