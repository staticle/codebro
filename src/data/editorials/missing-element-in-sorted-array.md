Given a sorted array of unique integers, return the `k`-th missing number in the sequence that starts at `nums[0]` and skips the values present in the array. The count starts from the leftmost array element, so numbers below `nums[0]` never count. With `nums` up to \(5 \cdot 10^4\) long and `k` up to \(10^8\), walking the integers one by one is the naive trap - the answer can sit far beyond the array, and `k` is too large to iterate.

## The key observation

For index `i`, `missing(i) = nums[i] - nums[0] - i` counts how many values were skipped between `nums[0]` and `nums[i]`, exclusive. Because the array is strictly increasing, `nums[i+1] >= nums[i] + 1`, so `missing` is non-decreasing - a monotone predicate we can binary search.

## Approach

1. If `k > missing(n - 1)`, the answer lies past the last element: return `nums[n-1] + (k - missing(n-1))`.
2. Otherwise binary search for the leftmost index `l` with `missing(l) >= k`.
3. Return `nums[l-1] + (k - missing(l-1))`.

Since `missing(0) = 0` and `k >= 1`, the boundary always has `l >= 1`, so `l - 1` is a valid index.

```text
missing(i) = nums[i] - nums[0] - i

if k > missing(n - 1):
    return nums[n - 1] + k - missing(n - 1)

l = 0, r = n - 1
while l < r:
    mid = (l + r) >> 1
    if missing(mid) >= k:
        r = mid
    else:
        l = mid + 1
return nums[l - 1] + k - missing(l - 1)
```

The gap between `nums[l-1]` and `nums[l]` contains exactly `missing(l) - missing(l-1)` missing values. By the choice of `l`, we have `missing(l-1) < k <= missing(l)`, so the `k`-th missing value is past `nums[l-1]` by `k - missing(l-1)` and still before `nums[l]`. If no such `l` existed inside the array, the count after the last element is `k - missing(n-1)`, handled by the first branch. Binary search is valid because `missing` never decreases, so once it reaches `k` it stays at least `k`.

## Complexity

- **Time:** \(O(\log n)\) - one binary search over the array, with constant work per step.
- **Space:** \(O(1)\) - only indices and the computed offsets.

## Edge cases

- `k` larger than all gaps: the answer is after the last element.
- Consecutive array, e.g. `[1,2,3]`: `missing` is all zeros, so any `k` falls in the first branch and returns `4, 5, ...`.
- Single element `[5]`: `missing(0) = 0`, so `k = 1` returns `6`.
- A large first value: numbers below `nums[0]` are not counted, since `missing` is measured from `nums[0]`.
- `k == missing(n-1)`: the search finds the leftmost index where the count reaches `k`, and the formula still returns the `k`-th value.
- Duplicated values are excluded by the constraints, but they would break monotonicity if present.
