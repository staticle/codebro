Count index triplets $i < j < k$ with `nums[i] + nums[j] + nums[k] < target`. Up to 3500 numbers rules out the $O(n^3)$ enumeration - roughly $4 \times 10^{10}$ triplets at the limit - so the intended bound is $O(n^2)$. Sorting first is safe: the condition depends only on the three chosen values, and each three-element index set has exactly one increasing arrangement, so a permutation cannot change how many subsets are below the target.

## Approach

Sort, then fix the smallest index and use two pointers for the remaining pair.

1. Sort `nums` ascending.
2. For each `i` from 0 to `n - 3`, set `j = i + 1` and `k = n - 1`.
3. While `j < k`, compute `x = nums[i] + nums[j] + nums[k]`.
4. If `x < target`, every `k'` with `j < k' <= k` also works, so add `k - j` to the answer and increment `j`.
5. Otherwise decrement `k`.
6. Return the total.

```text
sort(nums)
ans = 0
for i in 0 .. n-3:
    j = i + 1
    k = n - 1
    while j < k:
        x = nums[i] + nums[j] + nums[k]
        if x < target:
            ans += k - j
            j += 1
        else:
            k -= 1
return ans
```

For a fixed `i`, the invariant is that every valid triplet whose smallest index is `i` and whose middle element is before `j`, or whose largest element is after `k`, has been counted exactly once. When `x < target`, sorted order gives `nums[j] + nums[k'] <= nums[j] + nums[k]` for all `k' <= k`, so all `k - j` triples pairing `j` with `j+1 .. k` are valid; adding them and advancing `j` counts them without loss. When `x >= target`, for every `j' >= j` the sum only grows, so this `k` can never pair with a remaining `j` and is discarded. The loop ends at `j == k`, and the outer loop covers every possible smallest index, so every valid triplet is counted exactly once.

## Complexity

- **Time:** `O(n²)` - the sort costs `O(n log n)` and the two-pointer scan is `O(n)` per fixed `i`.
- **Space:** `O(1)` beyond the sort (`O(n)` if a sorted copy is made).

## Edge cases

- Fewer than three elements, including the empty array: 0.
- Duplicate values: triplets are index triplets, so repeated values are counted with multiplicity; the position-based pointer count handles this.
- Negative target or negative values: sorting and comparisons never assume positivity.
- Sum exactly equal to the target: not counted, since the condition is strict; the else branch retreats `k`.
- The stated answer bound of $10^9$ fits a signed 32-bit integer, but a 64-bit accumulator is harmless.
