Count the non-empty subarrays whose leftmost element is no larger than every other element in the subarray. Equivalently, a subarray starting at `i` is valid when `nums[i]` is a minimum of it - ties are allowed. With \(n\) up to \(5 \cdot 10^4\), checking all \(O(n^2)\) subarrays (or comparing elements inside each) is the naive trap.

## The key observation

Fix a start `i`. A subarray `[i..j]` stays valid for every `j` until the first element strictly smaller than `nums[i]` appears; equal elements do not break it. So if `right[i]` is the index of the next strictly smaller element (or `n`), start `i` contributes exactly `right[i] - i` valid subarrays.

## Approach

1. Initialize `right` to `n` for every index.
2. Scan from right to left with a monotonic stack of indices.
3. While the stack is non-empty and `nums[stack.top] >= nums[i]`, pop - those are not strictly smaller.
4. If the stack is non-empty afterwards, its top is the nearest strictly smaller element: set `right[i]` to it.
5. Push `i` and continue.
6. Return the sum of `right[i] - i`.

```text
n = len(nums)
right = [n] * n
stk = []
for i in n-1 down to 0:
    while stk not empty and nums[stk.top] >= nums[i]:
        stk.pop()
    if stk not empty:
        right[i] = stk.top()
    stk.push(i)
return sum(right[i] - i for i in 0..n-1)
```

For each `i`, every element in `[i..j]` with `j < right[i]` is at least `nums[i]`, since nothing strictly smaller occurs before `right[i]`; hence all `right[i] - i` such subarrays are valid. Any `j >= right[i]` includes `nums[right[i]] < nums[i]`, so it is invalid. Summing over starts counts each subarray exactly once, by its unique left endpoint. The stack maintains its standard invariant: popping all values greater than or equal to `nums[i]` leaves the closest index to the right whose value is strictly smaller, because any nearer smaller candidate would still be on top. Equal values are deliberately popped, since they do not invalidate a subarray.

## Complexity

- **Time:** \(O(n)\) - each index is pushed once and popped at most once.
- **Space:** \(O(n)\) - the `right` array and the stack.

## Edge cases

- Strictly decreasing `[3,2,1]`: only the singleton subarrays are valid, total `3`.
- All equal `[2,2,2]`: `right` is all `n`, total \(n(n+1)/2 = 6\).
- Strictly increasing `[1,2,3]`: every subarray is valid, total `6`.
- Single element: returns `1`.
- The maximum total is about \(1.25 \cdot 10^9\) for \(n = 5 \cdot 10^4\), which still fits a signed 32-bit integer.
