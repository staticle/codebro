Choose a subsequence of exactly `m` elements and maximize the product of its first and last values. The trap is enumerating subsequences: the middle elements do not matter at all, and for a fixed last index the only decision is where the first element sits. Values can be negative, so the best first element may be the minimum rather than the maximum.

## The key observation

If the last element sits at index `i`, the first can be any index `p <= i - m + 1` - there are `m - 2` slots in between, which the array always fills. For a fixed last value `x`, the product `x * first` is maximized by either the smallest or the largest eligible first value. As `i` advances, the eligible prefix only grows, so its minimum and maximum can be maintained incrementally.

## Approach

Sweep `i` from `m-1` to `n-1`, feeding `nums[i-m+1]` into the running `mi` and `mx` - that is exactly the newly eligible first index. The candidate is `max(nums[i] * mi, nums[i] * mx)`, and the answer is the maximum over `i`.

```text
ans = -infinity, mi = +infinity, mx = -infinity
for i = m-1 .. n-1:
    x = nums[i], y = nums[i - m + 1]
    mi = min(mi, y)
    mx = max(mx, y)
    ans = max(ans, x * mi, x * mx)
return ans
```

For each last index `i`, `mi` and `mx` are the extremes of `nums[0..i-m+1]`, exactly the eligible first indices - by induction on `i`, since the newly eligible index is `i-m+1`. A linear function `x * p` over a set attains its maximum at an extreme, so `max(x * mi, x * mx)` is the best product for that last index. Every size-`m` subsequence has some last index, so taking the maximum over `i` gives the global answer.

## Complexity

- **Time:** `O(n)` - one pass, with `O(1)` work per index.
- **Space:** `O(1)` beyond the input.

## Edge cases

- `m = 1`: first and last are the same element, so the product is `x^2` - always non-negative.
- `m = n`: only `nums[0] * nums[n-1]` is possible; the sweep runs once with `y = nums[0]`.
- All values negative: the positive product comes from `mi * mx` (both negative), and `mx` is the least negative.
- Mixed signs: both extremes are tried, so the sign choice is automatic.
- Products reach `10^10`, so use 64-bit arithmetic (`long long`) in typed languages.
- Zeros: a zero first or last value gives 0, which the extremes include.
