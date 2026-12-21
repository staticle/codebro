You may reorder `nums` freely; the score of an arrangement is the number of positive prefix sums, and you want the maximum. With `n` up to $10^5$, trying permutations is hopeless. The naive trap is sorting ascending - putting large negatives first kills every later prefix - or assuming negatives should be interleaved between positives to "recover" prefixes, which never helps because a prefix sum is order-sensitive only through which elements it has seen.

## The key observation

For any arrangement, the sum of its first `k` elements is at most the sum of the `k` largest elements of `nums`. So if the descending-order prefix sum at position `k` is non-positive, no arrangement can have a positive `k`-th prefix. In the descending order all positives come first and then everything is non-positive, so once a prefix sum drops to or below zero every later prefix sum is also non-positive. Therefore the number of positive prefixes produced by the descending order is an upper bound for every arrangement, and the descending order attains it.

## Approach

Sort descending, accumulate, and stop at the first non-positive sum; the index reached is the score. If the running sum never drops, the score is `n`.

```text
sort nums descending
s = 0
for i = 0..n-1:
    s = s + nums[i]
    if s <= 0: return i
return n
```

The returned index `i` is exactly the count of positive prefix sums before the first non-positive one, because the loop returns as soon as the sum is not positive. Combined with the observation, no arrangement can score more than `i`, and the descending one scores exactly `i` - so the scan's result is optimal. The `<= 0` comparison is deliberate: a prefix sum of zero is not positive.

## Complexity

- **Time:** `O(n log n)` for the sort plus `O(n)` for the scan.
- **Space:** `O(1)` extra beyond the sort itself.

## Edge cases

- All negative, e.g. `[-2, -3, 0]`: the first prefix is already non-positive, so the answer is 0.
- All positive: every prefix is positive and the answer is `n`.
- Zeros: a zero prefix is not positive, so the scan stops there; `[0, 5]` returns 0 immediately, while `[5, 0, 4]` sorted as `[5, 4, 0]` keeps positive sums (5, 9, 9) and returns 3.
- One element: 1 if it is positive, otherwise 0.
- Large magnitudes: the running sum can reach $10^{11}$, so use a 64-bit accumulator in C++ or Java.
- Duplicates and equal values: their relative order does not matter.
- A positive total does not imply all prefixes are positive; the scan stops at the first dip regardless of the final sum.
