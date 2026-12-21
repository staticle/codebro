A digit string is balanced when the sum of the digits at even indices equals the sum at odd indices. The string has at most 100 digits, so any linear pass is fast enough; the real traps are miscounting index parity - comparing how many even and odd digits there are, or bucketing by digit-value parity instead of index parity - and forgetting that a digit's value says nothing about its position: the `2` at index 1 is an odd-index digit even though it is even.

## The key observation

The two required sums are independent accumulators that can be filled in a single left-to-right pass: the parity of the index decides the bucket, and each bucket only needs a running total. No string slicing such as `num[::2]` is needed, which keeps the pass allocation-free and works identically in every language.

## Approach

Keep a two-element array `sums` indexed by `i % 2`. Enumerate the digits, convert each character to its integer value, and add it to `sums[i % 2]`. At the end compare the two entries.

```text
sums = [0, 0]
for i, ch in enumerate(num):
    sums[i % 2] += int(ch)
return sums[0] == sums[1]
```

After processing the first `i + 1` digits, `sums[0]` is the sum of digits at even indices and `sums[1]` the sum at odd indices among those digits, by induction on the index: each digit is added exactly once, to the bucket matching the parity of its position, and no other bucket changes. At the end the buckets hold the two sums the definition asks about, so the equality test accepts exactly the balanced strings.

## Complexity

- **Time:** `O(n)` - one pass over the string.
- **Space:** `O(1)` - two accumulators.

## Edge cases

- `"24123"`: even indices sum `2 + 1 + 3 = 6`, odd sum `4 + 2 = 6`, balanced.
- `"1234"`: `1 + 3 = 4` versus `2 + 4 = 6`, not balanced.
- All zeros: both sums are `0`, balanced.
- Equal halves of an even-length string are not automatically balanced - index parity, not position within the half, decides.
- Odd length: the even-index bucket receives one more digit, which the accumulator absorbs without a special case.
