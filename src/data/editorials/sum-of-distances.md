Given a 0-indexed integer array `nums`, return `arr` where `arr[i]` is the sum of `|i - j|` over all other indices `j` with `nums[j] == nums[i]`, and `0` when the value occurs once. With up to `10^5` elements, comparing every pair inside each group of equal values is quadratic - a single repeated value costs about `5 * 10^9` comparisons - so direct pair summing is the trap. The reference groups indices by value and slides the distance sum from one occurrence to the next in constant time.

## The key observation

For the sorted index list `p0 < p1 < ... < p(m-1)` of one value, suppose the total distance at `p_i` is known. Moving to `p(i+1)` by `delta = p(i+1) - p_i` changes every term predictably: the `i + 1` indices up to `p_i` become `delta` farther away, while the `m - i - 1` indices from `p(i+1)` onward become `delta` closer. Keeping the left and right sums separately turns that into two arithmetic updates.

## Approach

- One pass over `nums` fills a map from value to the list of its indices; each list is already increasing.
- For a list `idx` of length `m`, seed `left = 0` (nothing precedes `idx[0]`) and `right = sum(idx) - m * idx[0]` (distances from `idx[0]` to every later index).
- For each position `i`, write `ans[idx[i]] = left + right`, then slide: `delta = idx[i + 1] - idx[i]`, `left += delta * (i + 1)`, `right -= delta * (m - i - 1)`.
- Groups are independent and every index belongs to exactly one, so `ans` ends up complete.

```text
groups = {}
for i, x in nums:
    groups[x].append(i)

ans = [0] * len(nums)
for idx in groups.values():
    left = 0
    right = sum(idx) - len(idx) * idx[0]
    for i in range(len(idx)):
        ans[idx[i]] = left + right
        if i + 1 < len(idx):
            delta = idx[i + 1] - idx[i]
            left += delta * (i + 1)
            right -= delta * (len(idx) - i - 1)
return ans
```

Invariant at the top of iteration `i`: `left` is the sum of `idx[i] - idx[k]` for `k < i` and `right` is the sum of `idx[k] - idx[i]` for `k > i`, so their sum is exactly the required answer. It holds for `i = 0` by construction, and the slide re-establishes it for `i + 1`: indices `k <= i` gain exactly `delta`, indices `k >= i + 1` lose exactly `delta`. By induction every occurrence receives its correct total.

## Complexity

- **Time:** `O(n)` - grouping is one pass, and each index is touched a constant number of times inside its group.
- **Space:** `O(n)` for the groups, the answer array and the per-group sums.

## Edge cases

- All values distinct: every group has one index, `left + right = 0`, matching `[0,5,3] -> [0,0,0]`.
- Two occurrences: both entries receive their mutual distance.
- Long groups with large indices: sums exceed 32-bit range (`10^5` indices up to `10^5` apart), so use 64-bit integers (`long`, Python `int`).
- Values up to `10^9` are only used as hash keys; no arithmetic is performed on them.
- Repeated values scattered far apart are handled by the same slide, because only consecutive positions of a group matter.
