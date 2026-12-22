A sorted array holds `n-1` distinct numbers drawn from `0..n-1`, with exactly one value missing; return it. The length can reach 10,000. The naive trap is a linear scan checking each index against its value, or summing `0..n-1` and subtracting the array sum - both are `O(n)` and ignore the fact that the array is already sorted.

## The key observation

In a sorted, duplicate-free array with a single missing value `d`, every index `i < d` satisfies `nums[i] == i`, while every index `i >= d` satisfies `nums[i] == i + 1 > i`. So the predicate `nums[i] > i` is monotone: false up to `d-1`, true from `d` onward. The first index where it holds is the missing value; if it never holds, the missing value is `len(nums)` (the largest value of the range).

## Approach

Binary search for the first index where `nums[i] > i`:

- `l = 0`, `r = len(nums)`.
- If `nums[mid] > mid`, the first true index is at or left of `mid`: `r = mid`.
- Otherwise `nums[mid] == mid`, so `mid` lies before the gap: `l = mid + 1`.
- Return `l` when `l == r`.

```text
l = 0, r = len(nums)
while l < r:
    mid = (l + r) >> 1
    if nums[mid] > mid: r = mid
    else: l = mid + 1
return l
```

Invariant: indices below `l` satisfy `nums[i] == i` and indices from `r` onward satisfy `nums[i] > i`; it is vacuous initially. If `nums[mid] > mid`, monotonicity makes every index `>= mid` true, so `r = mid` is safe. Otherwise `nums[mid] == mid`, and every index `<= mid` is false, so `l = mid + 1`. At termination `l == r` is the first true index - or `len(nums)` when no index is true - which is exactly the missing value.

## Complexity

- **Time:** `O(log n)` - one binary search.
- **Space:** `O(1)`.

## Edge cases

- `[0]` → 1: the missing value is the largest one.
- `[1]` → 0: the missing value is the smallest one.
- `[0,1,3]` → 2.
- `[0,1,2,3,4,5,6,7,9]` → 8.
- Missing largest value: the predicate is never true and the loop returns `len(nums)`.
- Missing smallest value: the predicate is true at index 0 and the loop returns 0 immediately.
