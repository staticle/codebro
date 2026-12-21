Replace every even number with 0, every odd number with 1, then sort non-decreasingly. The array has at most 100 elements, so the naive approach - do the three steps literally with a comparison sort - is perfectly fast; the trap is stopping at "it works" without noticing that the sorted result is fully determined by a single count.

## The key observation

After replacement the array contains only 0s and 1s, and sorting a 0/1 array merely moves all zeros to the front. The result is exactly `even` zeros followed by `n - even` ones, where `even` is the number of even values - no sort is needed at all.

## Approach

- Count how many values are even.
- Write 0 into the first `even` positions and 1 into the remaining positions.
- Return the array.

```text
even = count of x in nums with x % 2 == 0
for i in 0 .. even - 1:
    nums[i] = 0
for i in even .. len(nums) - 1:
    nums[i] = 1
return nums
```

A value maps to 0 exactly when it is even, so the transformed multiset contains exactly `even` zeros and `n - even` ones. A non-decreasing 0/1 sequence is uniquely determined by those counts - all zeros, then all ones - and the two loops write precisely that sequence. Overwriting the input in place is safe because the count is computed before any element is modified, and the original values are never read again.

## Complexity

- **Time:** $O(n)$ - one counting pass and two writing passes.
- **Space:** $O(1)$ extra - the result is written into the input array.

## Edge cases

- All even: every element becomes 0.
- All odd: every element becomes 1.
- A single element: the result has one element, 0 or 1.
- Zeros and negatives, even outside the stated constraints, still map correctly, because only parity is examined: `0` is even and `-1` is odd.
- The returned array aliases the input; a caller that still needs the original should pass a copy.
