For each interior index `i` of `nums`, the beauty is `2` when `nums[i]` is strictly greater than every element to its left and strictly less than every element to its right, `1` when it is only a strict local peak between its two immediate neighbors, and `0` otherwise. Sum the beauties over `1 <= i <= n - 2`. The naive check compares `nums[i]` with every element on both sides, which is `O(n^2)` for `n` up to 10^5. The key constraint is that "all elements to one side" is an aggregate, not a list: it is exactly the prefix maximum on the left and the suffix minimum on the right.

## The key observation

`nums[j] < nums[i]` for every `j < i` if and only if `max(nums[0..i-1]) < nums[i]`. The right side is symmetric: `nums[i] < nums[k]` for every `k > i` if and only if `nums[i] < min(nums[i+1..n-1])`. Both aggregates can be maintained in linear time, so beauty 2 is a constant-time test per index.

## Approach

- Precompute `right[i] = min(nums[i..n-1])` in a right-to-left pass, so `right[i+1]` is the minimum strictly to the right of `i`.
- Walk `i` from `1` to `n-2`, keeping `l = max(nums[0..i-1])`.
- If `l < nums[i] < right[i+1]`, add 2.
- Otherwise, if `nums[i-1] < nums[i] < nums[i+1]`, add 1.
- Then update `l = max(l, nums[i])`, after the evaluation so the prefix excludes `i`.

```text
right[n-1] = nums[n-1]
for i = n-2 down to 0:
    right[i] = min(nums[i], right[i+1])

ans = 0
l = nums[0]
for i = 1 to n-2:
    if l < nums[i] and nums[i] < right[i+1]:
        ans += 2
    elif nums[i-1] < nums[i] and nums[i] < nums[i+1]:
        ans += 1
    l = max(l, nums[i])
return ans
```

At the top of each iteration the invariant is `l = max(nums[0..i-1])` and `right[i+1] = min(nums[i+1..n-1])`, so the first test is exactly the definition of beauty 2. If it fails, the second test is exactly the definition of beauty 1. The `else` is safe because beauty 2 implies `nums[i-1] < nums[i] < nums[i+1]`, so an index that scores 2 can never need the 1-point branch. Each interior index is evaluated once, and the endpoints are skipped by the loop bounds.

## Complexity

- **Time:** `O(n)` - one suffix pass and one prefix pass.
- **Space:** `O(n)` for the suffix-minimum array (the prefix maximum is a single variable).

## Edge cases

- `n = 3`: exactly one interior index is evaluated.
- Strictly decreasing `nums`: every test fails, the answer is `0`.
- Equal neighbors or plateaus: the strict inequalities reject them, so a flat top scores 0.
- Beauty 2 always implies a local peak, which is why the `elif` ordering never loses points.
- Values up to 10^5 and length up to 10^5: the sum fits in a 64-bit integer.
