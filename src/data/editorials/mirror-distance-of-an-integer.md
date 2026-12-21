The mirror distance of $n$ is $|n - \text{reverse}(n)|$, where reversing the digits may drop leading zeros (`reverse(10) = 1`). The input bound is tiny - $n \le 10^9$, at most ten digits - so there is no algorithmic difficulty at all; the only traps are bookkeeping ones: trailing zeros in the reversal and integer overflow in languages with fixed-width integers.

## Approach

Reverse the digits and subtract. Either implementation works: convert to a string, reverse it, parse back to an integer; or do it arithmetically with `y = y * 10 + x % 10` in a loop until `x` runs out. The arithmetic form naturally discards leading zeros because they are absorbed as extra multiplications by ten of zero, and the string form discards them when `int(...)` parses `"01"` as `1`.

```text
rev = 0
while n > 0:
    rev = rev * 10 + n % 10
    n = n / 10
return abs(original - rev)
```

The loop invariant is that after each step, `rev` holds the digits of the original number seen so far, read in reverse order, as a plain integer. When the loop ends, `rev` equals `reverse(n_original)`: every digit has been appended exactly once in the order the original number emitted them from the right, which is precisely the left-to-right order of the reversal. Leading zeros of the reversal cost nothing because appending zero contributes `rev * 10 + 0`. The absolute difference is then returned directly; no case analysis is needed because the definition is already total.

On overflow: the original $n \le 10^9$ has at most ten digits, and the only ten-digit value allowed is $10^9$ itself, whose reversal is 1; every other input has at most nine digits, so `rev` is at most $10^9 - 1$ and `abs(n - rev)` fits comfortably in a signed 32-bit integer. Python's unbounded integers make this moot entirely.

## Complexity

- **Time:** $O(d)$ where $d \le 10$ is the number of digits.
- **Space:** $O(1)$ for the arithmetic form; $O(d)$ if a reversed string is built.

## Edge cases

- Palindromes such as 7 or 121: the reversal equals $n$ and the distance is 0.
- Trailing zeros, e.g. $n = 10$: the reversal is 1, not `01` interpreted as two digits; the distance is 9.
- Single-digit inputs: every one is a palindrome, so the answer is always 0.
- $n = 10^9$: reversal is 1, giving $999999999$, which still fits in 32 bits.
- No zero-padding of the result: the answer is an integer, never a fixed-width digit string.