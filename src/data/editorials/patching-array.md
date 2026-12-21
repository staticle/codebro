Given a sorted array `nums` and a target `n` up to $2^{31}-1$, add values to the array so that every integer in `[1, n]` is a subset sum, using as few additions as possible. The naive trap is to enumerate which sums are missing and patch each gap one by one: subset sums grow exponentially, and patching each hole is far from minimal. The useful state is not the set of sums but the smallest value that still cannot be formed.

## Approach

Let `x` be the smallest integer not yet known to be formable, maintaining the invariant that every value in `[1, x-1]` is formable from the numbers considered so far. Start with `x = 1`, which is vacuously true. For the next unused number `nums[i]`:

- If `nums[i] <= x`, consume it. The old coverage `[1, x-1]` plus `nums[i]` covers `[nums[i]+1, nums[i]+x-1]`, and because `nums[i] <= x` the two intervals touch or overlap, giving `[1, x+nums[i]-1]`. Set `x += nums[i]` and advance `i`.
- Otherwise (`nums[i] > x`, or no numbers remain), `x` is unreachable: every remaining number is larger than `x`, and any subset avoiding them sums to less than `x`. At least one patch is unavoidable. The best patch is exactly `x`: it fills the hole and, since `[1, x-1]` was covered, extends coverage to `[1, 2x-1]`. A larger patch would still leave `x` uncovered; a smaller one extends no further. Increment the answer and set `x *= 2`.

Stop as soon as `x > n`.

```text
x = 1
ans = 0
i = 0
while x <= n:
    if i < len(nums) and nums[i] <= x:
        x += nums[i]
        i += 1
    else:
        ans += 1
        x *= 2
return ans
```

The invariant is preserved by both branches, so when the loop ends every value in `[1, n]` is covered. Minimality follows from the fact that a patch is only counted when `x` is provably unformable from everything left, so any solution needs a patch at that point, and patching `x` maximizes the coverage gained. Greedy choice is therefore safe at every step.

## Complexity

- **Time:** `O(m + log n)` where `m = nums.length` - each iteration either consumes one number or doubles `x`, and the loop stops at `n`.
- **Space:** `O(1)` - only the index, counter and coverage bound are stored.

## Edge cases

- `nums` already covers `n`: zero patches.
- `nums[0] > 1`: patch `1` first, then coverage can absorb the array.
- Large `n` with no useful numbers: roughly $\log_2 n$ patches.
- Duplicate or tiny values: harmless, each extends coverage by its own value.
- `x` can exceed 32-bit range when `n` is near $2^{31}-1$, so use 64-bit arithmetic in fixed-width languages.
