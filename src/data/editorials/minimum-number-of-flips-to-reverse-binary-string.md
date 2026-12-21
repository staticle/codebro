Take the binary representation of `n` and flip bits so the string equals its own reverse, minimizing flips. Constructing the reversed string and diffing is the naive route; the reference pairs positions from the outside in, since the constraint `n <= 10^9` means the string is only about 30 bits long anyway.

## Approach

Write `s = bin(n)[2:]` and let `m = len(s)`. Position `i` is mirrored by `m - 1 - i`. For each mirrored pair, if the two bits already agree nothing must change; if they differ, both bits must flip - one flip can never fix a mismatched pair because a single flip changes only one side of the pair. Sum the mismatches over the first half and double.

```text
s = binary representation of n
m = len(s)
flips = 0
for i in 0..m/2 - 1:
    if s[i] != s[m - 1 - i]: flips += 1
return flips * 2
```

The invariant: the pairs `(i, m - 1 - i)` partition the non-middle positions, and palindromicity is exactly the condition that every pair agrees. Each pair is an independent subproblem with cost `0` or `2`, so the sum of per-pair minima is the global minimum - matching pairs cost nothing, mismatching pairs cost exactly two flips, and no flip is ever shared between pairs.

## Complexity

- **Time:** `O(log n)` - one pass over at most 30 bits.
- **Space:** `O(log n)` for the string, `O(1)` counters.

## Edge cases

- Palindromes such as `n = 7` (`"111"`) or any `n` of the form `2^k - 1` need `0` flips.
- Odd-length strings: the middle bit mirrors itself and is irrelevant.
- `n = 1` is `"1"`, a palindrome, answer `0`.
- The leading bit is always `1` (no leading zeros), so a mismatch there forces a flip of the trailing bit too - the pairing handles this without special cases.
- `n = 10` (`"1010"`) has two mismatched pairs, giving `4`.