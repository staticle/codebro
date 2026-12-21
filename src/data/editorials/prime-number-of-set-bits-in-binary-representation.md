For every integer in `[left, right]`, count its set bits and test whether that count is prime; return how many pass. With `right <= 10^6` and a range width of at most `10^4`, the naive trap is a per-number trial-division primality test, or sieving up to `right` when only the *popcount* needs a primality test. The constraint that matters is the bit width: `right < 2^20`, and no number at most `10^6` can have 20 set bits (the smallest value with 20 ones is `2^20 - 1`, which is already too large), so the popcount is at most 19. There are only eight primes to check: 2, 3, 5, 7, 11, 13, 17, 19.

## Approach

1. Put those primes in a set.
2. For each `i` from `left` to `right`, compute its popcount.
3. Increment the answer when the popcount is in the set.

```text
primes = {2, 3, 5, 7, 11, 13, 17, 19}
ans = 0
for i in left..right:
    if popcount(i) in primes:
        ans += 1
return ans
```

Every popcount of a number in range is one of `0..19`, and the set lists exactly the primes in that range, so the membership test is exactly the primality test - no arithmetic beyond the popcount is needed. Summing the indicator over the inclusive range therefore counts exactly the numbers whose binary representation has a prime number of ones. The popcount itself takes `O(log right)` bit operations with a builtin, or `O(popcount)` with Kernighan's `n &= n - 1` loop.

## Complexity

- **Time:** `O((right - left + 1) log right)` bit operations; with a hardware popcount it is `O(right - left + 1)`.
- **Space:** `O(1)` - one eight-element set.

## Edge cases

- `left = right`: checks the single number.
- `1`: popcount 1, not prime, contributes 0.
- `2`: binary `10`, popcount 1, also not counted.
- `3`: `11`, popcount 2, counted.
- `2^19 - 1 = 524287`: popcount 19, prime, counted - the maximum possible popcount.
- Any range containing powers of two: popcount 1, never counted.
