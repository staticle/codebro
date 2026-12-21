Maximize `nums[i] + nums[j]` over index pairs with `j - i >= k`. Here `n` reaches `10^5` and values reach `10^9`, so the `O(n^2)` enumeration of all pairs - up to about `5 * 10^9` - is hopeless, and a sliding window with a monotonic queue is overkill because the candidate window never shrinks.

## The key observation

For a fixed right endpoint `j`, the best partner is simply the maximum of `nums[0..j - k]`. As `j` advances by one, that candidate set grows by exactly one element, `nums[j - k]`, and never loses one - so a running maximum replaces any queue.

## Approach

- Initialize `x = 0` and `ans = 0`.
- For `j` from `k` to `n - 1`: first fold `nums[j - k]` into `x` (`x = max(x, nums[j - k])`), then update `ans` with `x + nums[j]`.
- Since every `nums[i] >= 1`, initializing `x` to 0 is safe: the first iteration overwrites it with `nums[0]`.

```text
x = 0
ans = 0
for j in k..n-1:
    x = max(x, nums[j - k])
    ans = max(ans, x + nums[j])
return ans
```

The invariant is that after the update at step `j`, `x` equals `max(nums[0..j - k])` - true by induction, since the window gains exactly `nums[j - k]` per step and a running maximum of a growing set is exact. Every valid pair `(i, j)` satisfies `i <= j - k`, so when the loop reaches `j`, `x` already includes `nums[i]`; the pair is therefore considered no later than its own `j`, and `ans` takes the maximum over all `j` of the best pair ending at `j`. That is the global maximum over all valid pairs, with no pair examined twice and none skipped.

## Complexity

- **Time:** `O(n)`, one pass.
- **Space:** `O(1)`.

## Edge cases

- `k = n - 1`: only the pair `(0, n - 1)` is valid.
- `k = 1`: `x` is the prefix maximum, so the answer compares each element with the best earlier one.
- Large values: sums reach `2 * 10^9`, exceeding 32-bit signed range in typed languages.
- `n = 2`: at least one valid pair exists because `k <= n - 1`.
- Decreasing arrays: the best pair is often `(0, n - 1)`; the running maximum handles it without special cases.
