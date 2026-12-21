Given a strictly increasing array of positive integers and `k`, return the `k`-th positive integer absent from the array. With `n <= 1000` a linear scan passes, but the stated follow-up asks for better than `O(n)`, and the reference does binary search. The naive traps are generating missing numbers one by one (`O(n + k)`) and forgetting that the array can start above `1`.

## The key observation

For index `mid`, the number of positive integers missing up to `arr[mid]` is `arr[mid] - (mid + 1) = arr[mid] - mid - 1`: there are `arr[mid]` positive numbers in `1..arr[mid]` and `mid + 1` of them are present. This count is non-decreasing in `mid`, so we can binary search for the first index where it reaches `k`.

## Approach

- If `arr[0] > k`, the `k`-th missing number lies before the array: return `k`.
- Binary search `left = 0`, `right = n` for the first index `mid` with `arr[mid] - mid - 1 >= k`; move `right = mid` when the count is large enough, otherwise `left = mid + 1`.
- At exit `left` is that first index, and `arr[left - 1]` is the largest present value before the answer.
- Before `arr[left - 1]` there are `arr[left - 1] - (left - 1) - 1 = arr[left - 1] - left` missing numbers, so the answer is `arr[left - 1] + k - (arr[left - 1] - left)`, which simplifies to `left + k`.

```text
if arr[0] > k: return k
left, right = 0, len(arr)
while left < right:
    mid = (left + right) // 2
    if arr[mid] - mid - 1 >= k: right = mid
    else: left = mid + 1
return arr[left - 1] + k - (arr[left - 1] - (left - 1) - 1)
```

The search maintains that every index before `left` has fewer than `k` missing numbers and that `right` is a position whose count is at least `k` (or the array end). At exit, the `k`-th missing number falls at or before `arr[left]`, and `arr[left - 1]` is the last present value below it. Counting forward from there by the remaining `k - missing_before` gives exactly the `k`-th missing number. The early return guarantees `left >= 1`, so `arr[left - 1]` is always a valid index.

## Complexity

- **Time:** `O(log n)` - the search halves the interval each step.
- **Space:** `O(1)`.

## Edge cases

- `arr[0] > k`: return `k` immediately; this also protects the `arr[left - 1]` access.
- All array values come before the answer: `left = n`, and the formula counts past the last element.
- `k = 1` with `arr = [1]`: the answer is `2`.
- `arr = [1,2,3,4], k = 2`: the missing numbers are `5, 6, ...`, so the answer is `6`.
- A single-element array is handled by the same search.
