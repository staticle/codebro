Split an integer array into two contiguous, non-empty parts so the left part is strictly increasing and the right part is strictly decreasing, then minimize the absolute difference between the two part sums; return `-1` if no split works. With `n <= 10^5`, checking monotonicity of both halves at each candidate cut is `O(n^2)` - the trap is re-scanning. Both properties are closed under taking prefixes and suffixes, so two linear boolean arrays plus prefix sums settle it in one pass each.

## Approach

- Build prefix sums `s[i] = nums[0] + ... + nums[i]`.
- `f[i]` is true exactly when `nums[0..i]` is strictly increasing: `f[i] = f[i - 1]` and `nums[i] > nums[i - 1]`.
- `g[i]` is true exactly when `nums[i..n - 1]` is strictly decreasing: `g[i] = g[i + 1]` and `nums[i] > nums[i + 1]`.
- For every cut `i` from `0` to `n - 2` with `f[i]` and `g[i + 1]`, compare `s[i]` with `s[n - 1] - s[i]` and keep the minimum absolute difference. If no cut qualifies, return `-1`.

```text
s = prefix sums of nums
f[0] = true
for i in 1 .. n - 1: f[i] = f[i - 1] and nums[i] > nums[i - 1]
g[n - 1] = true
for i in n - 2 .. 0: g[i] = g[i + 1] and nums[i] > nums[i + 1]
ans = infinity
for i in 0 .. n - 2:
    if f[i] and g[i + 1]:
        ans = min(ans, abs(s[i] - (s[n - 1] - s[i])))
return ans if ans < infinity else -1
```

The invariant is that `f[i]` is true iff every adjacent pair inside `nums[0..i]` increases, so the flag is exactly the "left half valid" predicate for the cut after `i`, and `g[i]` is the mirrored "right half valid" predicate for the cut before `i`. Every legal split corresponds to exactly one cut index `i` with both flags true; single-element halves are trivially monotonic and both base flags start true, so no cut is missed. The two sums at each qualifying cut come from the prefix array in `O(1)`.

## Complexity

- **Time:** `O(n)` - three linear passes.
- **Space:** `O(n)` for the prefix sums and flag arrays.

## Edge cases

- A plateau inside a half (`nums[i] == nums[i + 1]`) kills that side, because the inequality must be strict.
- `[2, 2]` is valid: both halves are single elements and the difference is `0`.
- `[3, 1, 2]`: the cut after index `0` fails because `[1, 2]` increases, and the cut after index `1` fails because `[3, 1]` does not decrease, so the answer is `-1`.
- Sums reach `10^5 * 10^5 = 10^10`, so keep the prefix sums in 64-bit integers.