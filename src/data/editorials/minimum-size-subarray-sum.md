Find the shortest contiguous subarray whose sum is at least `target`, or report `0`. All values are positive, which is the constraint that matters: sums only grow as a window expands. The naive approach enumerates all `O(n^2)` subarrays. The reference instead builds prefix sums and binary-searches each left endpoint, which is exactly the `O(n log n)` answer the follow-up asks for.

## Approach

Let `s[0] = 0` and `s[k]` be the sum of the first `k` elements. The sum of the subarray from `i` to `j-1` is `s[j] - s[i]`, so a window starting at `i` is long enough exactly when `s[j] >= s[i] + target`. Because every element is positive, `s` is strictly increasing, so `lower_bound` finds the smallest such `j`. The window `[i, j)` is then the shortest valid one starting at `i`; take the minimum of `j - i` over all `i`, and return `0` if none exists.

```text
s = [0] followed by prefix sums of nums
ans = n + 1
for i in 0..n:
    j = lower_bound(s, s[i] + target)
    if j <= n:
        ans = min(ans, j - i)
return ans if ans <= n else 0
```

For a fixed `i`, every `j' < j` has `s[j'] < s[i] + target`, so no shorter window starting at `i` is valid, and `j` itself is valid. Every subarray is represented as some pair `(i, j)` with `i < j`, so taking the minimum over all `i` cannot miss the global shortest. The sentinel `n + 1` is larger than any real length; if it survives, no valid subarray exists.

A sliding window gives the same answer in `O(n)`: expand `right`, and while the running sum reaches `target`, record the length and shrink from `left`. Positivity guarantees that shrinking never needs to be undone. The prefix-sum version is slightly more code but naturally handles the follow-up and makes the monotonicity explicit.

## Complexity

- **Time:** `O(n log n)` - `n + 1` binary searches, each `O(log n)`, after `O(n)` prefix construction.
- **Space:** `O(n)` for the prefix array (the sliding window needs only `O(1)`).

## Edge cases

- No subarray reaches `target`: returns `0`.
- One element already `>= target`: returns `1`.
- `target` equals the total sum: the whole array is the only window.
- Large sums: with `nums[i]` up to `10^4` and `n` up to `10^5`, prefix sums reach `10^9`; fixed-width languages should use 64-bit accumulators.
- All values positive is required - the binary search and the window argument both rely on strict monotonicity.
