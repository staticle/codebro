There are `n(n+1)/2` subarrays - up to about `2 * 10^8` for `n = 2 * 10^4` - and we need the `k`-th smallest of their sums. Generating every sum and sorting is `O(n^2 log n)` time and `O(n^2)` memory, far too heavy. The constraint that unlocks the problem is that all `nums[i]` are positive: window sums grow monotonically as the window expands, which is exactly what a sliding window and a binary search need.

## The key observation

Define `count(s)` as the number of subarrays whose sum is at most `s`. This function is non-decreasing in `s`, and the `k`-th smallest subarray sum `v` is the smallest value with `count(s) >= k`: for `s < v` fewer than `k` sums are at most `s`, and for `s >= v` at least `k` are. `count(s)` is computable in one linear pass because the elements are positive.

## Approach

Binary search `s` in `[min(nums), sum(nums)]`. The lower bound is safe since every subarray has sum at least the minimum element and some subarray (a single element) attains it; the upper bound is the whole-array sum, where all subarrays count.

To count with a window, keep `[j, i]` with running sum `total`: add `nums[i]`, and while `total > s` remove `nums[j]` and advance `j`. Then every subarray ending at `i` with start in `[j, i]` has sum at most `s`, contributing `i - j + 1`.

```text
l = min(nums)
r = sum(nums)
while l < r:
    mid = (l + r) / 2
    if count(mid) >= k:
        r = mid
    else:
        l = mid + 1
return l

function count(s):
    total = 0
    j = 0
    result = 0
    for i in 0..n-1:
        total += nums[i]
        while total > s:
            total -= nums[j]
            j += 1
        result += i - j + 1
    return result
```

For a fixed `i` the window invariant is that `j` is the smallest index with `sum(nums[j..i]) <= s`: the while loop stopped precisely because removing one more element would exceed `s`. Positivity means every start at or after `j` also has sum at most `s` and every start before `j` exceeds it, so `i - j + 1` is exact. Summing over `i` counts each subarray once by its right endpoint. Binary search then returns the smallest `s` with `count(s) >= k`, which by the observation is the `k`-th smallest sum.

## Complexity

- **Time:** `O(n log(sum(nums)))` - about 31 passes over the array.
- **Space:** `O(1)` extra.

## Edge cases

- `k = 1`: converges to the minimum element.
- `k = n(n+1)/2`: converges to the total sum.
- `n = 1`: `l = r = nums[0]`, the loop is skipped.
- Equal elements: equal sums from different subarrays count separately, which the window count handles naturally.
- Maximum values: the total sum is at most `10^9`, so 32-bit arithmetic suffices.
