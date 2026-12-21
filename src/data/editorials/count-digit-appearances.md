Count how many times a single digit appears across the decimal representations of all array elements. Element values reach `10^6`, so each number has at most seven digits and the total work is tiny; the substance is counting per position correctly - `22` contains two 2s - and handling digit 0 inside numbers like `100`.

## Approach

Peel digits off each number from the least significant end: repeatedly take `x % 10`, compare with the target digit, and divide `x` by 10. The loop runs once per digit position and stops when the number is exhausted. Since every `nums[i] >= 1`, the loop always sees the complete representation, and zeros are counted exactly where they occur - internal and trailing positions - which is exactly where zeros appear in a decimal numeral.

```text
ans = 0
for x in nums:
    while x > 0:
        if x % 10 == digit: ans += 1
        x //= 10
return ans
```

Each iteration extracts one digit and the quotient strictly decreases, so every position of every number is examined exactly once; a match at any position contributes 1, making the total the exact number of appearances. Converting to strings and counting characters would give the same result - the integer loop just avoids the conversion. Walk through the example: `[12, 54, 32, 22]` with digit 2 - 12 contributes one, 54 none, 32 one, 22 two, totaling 4. For `[1, 34, 7]` with digit 9, no position matches and the answer is 0.

## Complexity

- **Time:** `O(n log(max))` - one pass per element, one iteration per digit; at most a few thousand iterations under the constraints.
- **Space:** `O(1)`.

## Edge cases

- `digit = 0`: counted only inside numbers - `10` gives 1, `100` gives 2; no leading zeros exist to miscount.
- Repeated digits within one number each count: `22` contributes 2 for digit 2.
- A digit absent from every element returns 0.
- `nums[i] = 10^6` is `1000000`: six zeros and one 1.
- Single-element arrays and the maximum `n = 1000` both fit the same loop with no special casing.
