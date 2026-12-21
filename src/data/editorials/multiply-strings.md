We are given two non-negative integers as decimal strings and must return their product as a decimal string, without a BigInteger library and without converting the inputs to integers. Lengths reach 200, so the product can have up to 400 digits - far beyond any fixed-width integer - and the conversion ban exists because parsing would silently overflow in many languages. The naive trap is either to call `int(num1) * int(num2)` (forbidden, and wrong in the general case) or to build each partial product as a string and add strings one at a time, which works but needs a full string-addition routine per digit.

## Approach

Work on the digits directly, the way multiplication is done by hand.

- Allocate `arr` of length `m + n`, one slot per possible digit of the product.
- For every pair of digits `num1[i]` and `num2[j]`, add `a * b` into `arr[i + j + 1]`.
- After all pairs, walk the array from right to left carrying: `arr[i-1] += arr[i] // 10` and `arr[i] %= 10`.
- The leading slot may remain zero; start the output at index 0 if `arr[0]` is nonzero, otherwise at index 1.
- Return `"0"` immediately if either input is `"0"`.

The index `i + j + 1` is where the product of those two digits belongs: the digit at `i` has weight $10^{m-1-i}$ and the digit at `j` has weight $10^{n-1-j}$, so their product has weight $10^{m+n-2-i-j}$, and slot `k` of an `m+n`-digit array holds weight $10^{m+n-1-k}$; `k = i+j+1` matches.

```text
if num1 == "0" or num2 == "0": return "0"
arr = zeros(m + n)
for i from m-1 down to 0:
    for j from n-1 down to 0:
        arr[i+j+1] += digit(num1[i]) * digit(num2[j])
for i from m+n-1 down to 1:
    arr[i-1] += arr[i] // 10
    arr[i] %= 10
start = 0 if arr[0] else 1
return join(arr[start:])
```

The first loop computes exact coefficients: `arr[k]` ends up as the sum of all digit products of weight $10^{m+n-1-k}$, with nothing lost since a slot holds at most $200 \cdot 81$. The carry pass replaces this weighted-digit representation by the canonical one without changing the represented value - each step moves tens left and keeps the unit digit. The represented value is still the product, and after trimming the one possible leading zero the digits are its standard decimal form.

## Complexity

- **Time:** $O(mn)$ for the digit pairs plus $O(m+n)$ for the carry pass.
- **Space:** $O(m+n)$ for the digit array; the output string is the same order.

## Edge cases

- Either input `"0"` - return `"0"`; without the shortcut the trimming would produce an empty string.
- `"1"` times a 200-digit number - the leading slot stays 0 and is skipped.
- Single digits such as `"9"` times `"9"` - the carry reaches `arr[0]`.
- Long inputs whose product has exactly `m+n` digits, so `arr[0]` is nonzero.
