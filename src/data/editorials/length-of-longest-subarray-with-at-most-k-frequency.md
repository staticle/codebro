Given `nums` and `k`, return the length of the longest subarray in which no value occurs more than `k` times. `nums.length` reaches 10^5 and values reach 10^9, so checking all O(n^2) subarrays is too slow and a value-indexed array is too large - counts belong in a hash map. The subtle trap is shrinking: after adding one element, several prefix elements may have to leave before the window is valid again, so the shrink must be a `while` loop, not a single `if`.

## The key observation

"Every frequency at most `k`" is preserved when a window shrinks, so the problem has the sliding-window shape. When `nums[r]` is appended, it is the only value whose count can exceed `k`, since `[l, r-1]` was already valid. Shrinking from the left until `cnt[nums[r]] <= k` restores validity, and the resulting window is the longest valid window ending at `r`: any window starting earlier would still contain more than `k` copies of `nums[r]`, because the last removed element is itself a copy of `nums[r]`.

## Approach

```text
cnt = {}
l = 0
ans = 0
for r in 0 .. n-1:
    cnt[nums[r]] += 1
    while cnt[nums[r]] > k:
        cnt[nums[l]] -= 1
        l += 1
    ans = max(ans, r - l + 1)
return ans
```

Each index enters the window once and leaves at most once, so the inner loop is amortized `O(1)` per step. The invariant is that `[l, r]` is good after the shrink; the argument above shows it is maximal for this `r`, and the answer takes the maximum over all `r`. Every good subarray ends at some `r`, so none is missed.

## Complexity

- **Time:** `O(n)` amortized - the two pointers move monotonically.
- **Space:** `O(d)` for the counts, `d` the number of distinct values.

## Edge cases

- `k >= n`: the whole array is good.
- All elements equal: the answer is `k`.
- `k = 1` with alternating values: the answer is 2.
- Single element: 1, since `k >= 1`.
- Huge values (up to 10^9): a hash map handles them where an array would not.
- The `while` is essential: with a single `if`, the popped element might not be the over-represented one.
- Counts of values outside the window are irrelevant; only the current window's map matters.
