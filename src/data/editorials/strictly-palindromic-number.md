A number is strictly palindromic if its representation is a palindrome in every base from 2 through n-2 inclusive. The straightforward check - convert n to each base and test - looks like `O(n log n)`, and with n up to 10^5 it might even pass, but it hides a short proof that the answer is always false.

## The key observation

Look at base `n-2`, the largest required base. For `n >= 4`, `n = 1*(n-2) + 2`, so the representation is `"12"` whenever `n-2 > 2`, i.e. `n > 4`. A two-digit number is a palindrome only if its digits are equal, and 1 differs from 2. The boundary `n = 4` is the only case left: then `n-2 = 2` and 4 is `"100"` in binary, also not a palindrome. So no `n >= 4` is strictly palindromic.

## Approach

Return false immediately. Every reference solution in the problem file does exactly this - a per-base palindrome checker, digit reversal included, would only ever confirm the same answer more slowly. The interesting part is the argument above, not the code: the base `n-2` witness eliminates every admissible input at once.

```text
return false
```

For `n > 4`, base `b = n-2` lies in the required range `[2, n-2]`, and n in base b is `"12"`: quotient 1, remainder 2, and the digit 2 is valid because `2 < n-2`. Since the first and last digits differ, that representation is a witness of failure. For `n = 4` the only required base is 2, and `4 = "100"_2` is not a palindrome. Since the constraints start at `n = 4`, returning false is always correct - the loop the problem seems to ask for is never needed. Note that the witness is the largest required base, so successes in smaller bases (like base 2 for many numbers) can never rescue the property.

## Complexity

- **Time:** `O(1)` - a constant answer.
- **Space:** `O(1)`.

## Edge cases

- `n = 4`: the smallest allowed input, handled by the binary witness.
- `n = 5`: `"12"` in base 3, the first case of the general witness.
- Any larger `n`: `"12"` in base `n-2`, with the digit 2 always valid.
- A hypothetical `n < 4` would differ - for `n = 2` or `n = 3` the range of bases is empty, making the property vacuously true - but the constraints exclude those inputs.
