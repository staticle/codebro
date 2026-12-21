For each index `i`, take the subarray `nums[max(0, i - nums[i]) .. i]` and add all of its elements into one running total - an element counts once per subarray that contains it. With `n <= 100` and `nums[i] <= 1000`, even copying every subarray is fast enough, but the clamp `max(0, i - nums[i])` is where naive implementations go wrong: forgetting it, or using an exclusive right end, silently changes the answer.

## The key observation

The subarray for `i` is exactly the range `[l_i, i]` with `l_i = max(0, i - nums[i])`. Define the prefix sums `s[0] = 0`, `s[t+1] = s[t] + nums[t]`. Then any range sum is `s[r + 1] - s[l]`, so each index needs one subtraction and the whole answer is a single pass.

## Approach

Build the prefix array of length `n + 1`, then for each `i` add `s[i + 1] - s[max(0, i - nums[i])]` to the answer.

```text
s[0] = 0
for i in 0..n-1: s[i+1] = s[i] + nums[i]
ans = 0
for i in 0..n-1:
    ans += s[i+1] - s[max(0, i - nums[i])]
return ans
```

Invariant: `s[t]` is the sum of the first `t` elements - true at `t = 0`, and appending `nums[t]` keeps it true. Hence `s[i+1] - s[l]` is the sum of `nums[l..i]`, exactly the subarray assigned to `i`, and summing over every `i` counts each assigned subarray once. The clamp only matters when `i < nums[i]`, where the subarray starts at index 0; without it the index would be negative and, in Python, silently wrap around.

## Complexity

- **Time:** `O(n)` - one pass to build `s`, one to accumulate.
- **Space:** `O(n)` for the prefix array.

## Edge cases

- `i = 0`: `max(0, -nums[0]) = 0`, so the subarray is the single element `nums[0]`.
- `nums[i] = 1`: the subarray is a single element.
- `n = 1`: the answer is `nums[0]`.
- All values positive: no cancellation, the total only grows.
- `nums[i]` larger than `i`: the clamp turns the start into 0 for every such index.
