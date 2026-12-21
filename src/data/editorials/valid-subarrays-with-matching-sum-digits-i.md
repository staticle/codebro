Count the subarrays whose sum has both its first digit and its last digit equal to a given digit `x`. The array holds up to 1500 elements of up to `10^9`, so subarray sums reach `1.5 * 10^12` - too wide for 32 bits. The tempting shortcut is prefix sums bucketed by sum modulo 10, which settles the "last digit" half for free; it dies on the "first digit" half, because the leading digit has no additive structure that prefix counts can exploit. With `n <= 1500` - about 1.1 million `(l, r)` pairs - the direct double loop with a running sum is the intended solution.

## Approach

- Fix the left endpoint `l` and extend the right endpoint `r`, maintaining a running sum `s`; never recompute a subarray sum from scratch.
- A subarray is valid exactly when `s % 10 == x` and the leading digit of `s` equals `x`.
- Extract the leading digit by converting to a string, or by dividing by 10 until a single digit remains, as the C reference does.
- Count every pair passing both checks; no deduplication or bookkeeping is needed.

```text
ans = 0
for l in 0..n-1:
    s = 0
    for r in l..n-1:
        s += nums[r]
        if s % 10 == x and first_digit(s) == x:
            ans += 1
return ans
```

Correctness is a direct correspondence between pairs and subarrays: every non-empty subarray is exactly one pair `(l, r)` with `l <= r`, the inner loop enumerates each pair once, and `s` is the exact sum of that subarray in 64 bits (`1500 * 10^9` overflows 32-bit signed). Both conditions are properties of the sum alone, evaluated independently for each pair, so a subarray is counted if and only if it is valid - none skipped, none double-counted. Since every element is at least 1, all sums are positive and have a well-defined leading digit; `x` lies in 1..9, so the leading-digit-is-zero trap never arises.

## Complexity

- **Time:** `O(n^2)` pairs; each check is an `O(1)` modulo plus `O(number of digits)`, so overall `O(n^2)` - about `1.1 * 10^6` steps at `n = 1500`.
- **Space:** `O(1)` beyond the input.

## Edge cases

- Single-element array: counts only elements equal to `x`, since for a one-digit sum the first and last digit checks coincide.
- Sums that are exactly `x` (one digit): both checks reduce to the same test.
- Multi-digit sums ending in `x` but with a different leading digit: rejected.
- `x` unreachable as a leading digit (all sums too small): the answer is 0.
- Running sum kept in `int` in Java/C++ overflows: the references use `long`/`long long`.
- Maximum element `10^9` combined with 1500 elements: sums up to `1.5 * 10^12`.
