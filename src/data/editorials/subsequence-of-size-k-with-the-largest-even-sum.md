Order does not affect a subsequence's sum, so the task is really to choose `k` indices whose values have the largest possible **even** total. With `n` up to `10^5`, enumerating subsets or running a parity DP over every length is unnecessary. Sorting exposes the answer: take the `k` largest values, and if their sum is odd, repair the parity with the cheapest exchange across the sorted cut.

## The key observation

Let `S` be the sum of the `k` largest values. It is the largest sum of any `k`-subset, so if it is even it is optimal. If it is odd, any even-sum competitor differs from the chosen set by swapping some chosen values out and unchosen values in. At least one of those swaps must exchange values of opposite parity, since otherwise the parity of the sum would not change. Every chosen value is at least every unchosen value, so that one parity-changing swap loses no more than the entire collection of swaps. Thus it is enough to try the best single opposite-parity exchange.

## Approach

Sort `nums` ascending and compute `base = sum(nums[n-k:])`. If `base` is even, return it.

Otherwise examine the unselected prefix `nums[:n-k]`. Because it is sorted, the last odd value seen is the **largest** odd outside, and the last even value seen is the largest even outside. Symmetrically, scan the selected suffix from right to left: the last odd value seen is the **smallest** odd inside, and the last even value seen is the smallest even inside.

There are exactly two parity-fixing exchanges:

- remove the smallest selected even and add the largest unselected odd;
- remove the smallest selected odd and add the largest unselected even.

Take the better result. If neither exchange exists, sentinels make both candidates negative, and the answer is `-1`.

```text
sort(nums)
base = sum(nums[n-k .. n-1])
if base is even: return base

maxOddOut = maxEvenOut = -infinity
for x in nums[0 .. n-k-1]:
    if x is odd: maxOddOut = x
    else: maxEvenOut = x

minOddIn = minEvenIn = infinity
for x in reverse(nums[n-k .. n-1]):
    if x is odd: minOddIn = x
    else: minEvenIn = x

best = max(base - minEvenIn + maxOddOut,
           base - minOddIn  + maxEvenOut)
return best if best >= 0 else -1
```

The invariant is that the prefix/suffix cut contains the `k` largest values, and the recorded extremes are the best available values of each parity on each side. Any even `k`-subset is bounded by one of the two single exchanges, and each exchange is itself a valid `k`-subset, so taking their maximum is exact.

## Complexity

- **Time:** `O(n log n)` for sorting; the scans are `O(n)`.
- **Space:** `O(1)` extra beyond the sort's internal storage.

## Edge cases

- `k == n`: there is no outside element, so an odd base returns `-1`.
- `k == 1`: the base is the largest value; if it is odd, the best even alternative is the largest even value.
- All values have the same parity: an odd base may be impossible to repair.
- Zeros are even and can serve as the outside or inside exchange value.
- Duplicate values are harmless: only parities and magnitudes matter.
- Since `nums` is nonnegative, any real candidate is nonnegative; a negative result identifies the sentinel "no exchange" case.
