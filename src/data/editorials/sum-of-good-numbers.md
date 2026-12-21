An element is good when it is strictly greater than `nums[i-k]` and `nums[i+k]`, considering only indices that exist; if neither exists it is good. Return the sum of good elements. The trap is treating a missing neighbor as a zero (or as a failure): out-of-range indices impose no condition at all, and a boundary element with one existing neighbor only has to beat that one. Equality is also not enough - the comparison is strict.

## Approach

- For each index `i`, check the left neighbor only when `i - k >= 0`; if `nums[i] <= nums[i-k]`, skip.
- Check the right neighbor only when `i + k < n`; if `nums[i] <= nums[i+k]`, skip.
- Otherwise add `nums[i]` to the answer.

```text
ans = 0
for i in 0..n-1:
    if i - k >= 0 and nums[i] <= nums[i - k]:
        continue
    if i + k < n and nums[i] <= nums[i + k]:
        continue
    ans += nums[i]
return ans
```

The loop adds `nums[i]` exactly when every neighbor that exists is strictly smaller: each `continue` fires precisely when an existing neighbor is at least as large. When an index is out of range the corresponding condition is skipped, matching "if those indices exist". Hence the sum contains exactly the good elements and nothing else.

## Complexity

- **Time:** `O(n)` - two comparisons per index.
- **Space:** `O(1)`.

## Edge cases

- `k >= n`: no neighbors exist for any index, so every element is good and the result is the total sum.
- First and last `k` positions: only one neighbor is checked.
- Equal neighbor values: not good (`[1, 1]` with `k = 1` gives `0`).
- Strictly increasing array: interior elements fail against the right neighbor, but the last one is good.
- A single very large `k` on a short array is the same as "no neighbors".
