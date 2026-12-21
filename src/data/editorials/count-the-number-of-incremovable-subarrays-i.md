Count subarrays whose removal leaves `nums` strictly increasing (the empty array counts as increasing). With `n <= 50` the easy version tolerates brute force over all `O(n^2)` subarrays with an `O(n)` check, and the naive trap is exactly that `O(n^3)` enumeration. The reference is `O(n)` and works for the hard version: after removing `[l, r]`, the survivors are a prefix and a suffix, each of which must already be increasing.

## Approach

Let `i` be the last index of the initial strictly increasing prefix, so `nums[0..i]` is increasing and either `i = n-1` or `nums[i] >= nums[i+1]`. If `i = n-1` the whole array is increasing and every subarray works: `n(n+1)/2`.

Otherwise count removals `[l, r]`:

- Removing a suffix `[l, n-1]` needs only the prefix `nums[0..l-1]` increasing, i.e. `l <= i+1`: that is `i+2` subarrays, the initial value of `ans`.
- For the other removals let `j = r+1` be the first surviving suffix element. The suffix `nums[j..]` must be increasing, and the prefix condition is `nums[l-1] < nums[j]` for `l >= 1`. Walk `j` down from `n-1` while the suffix stays increasing; shrink `i` while `nums[i] >= nums[j]` so that `i` is the largest index with `nums[i] < nums[j]`. Then `l` can be `0..i+1`, adding `i+2`. If `nums[j-1] >= nums[j]`, no smaller `j` can have an increasing suffix, so stop.

```text
i = 0
while i+1 < n and nums[i] < nums[i+1]: i += 1
if i == n-1: return n*(n+1)/2
ans = i + 2
j = n-1
while j > 0:
    while i >= 0 and nums[i] >= nums[j]: i -= 1
    ans += i + 2
    if nums[j-1] >= nums[j]: break
    j -= 1
return ans
```

Every valid removal has a unique `(l, r)`. For `r = n-1` the suffix is empty, so only the prefix matters and there are `i+2` choices. For `r < n-1`, `j = r+1` lies in the increasing suffix, and the count `i+2` enumerates `l = 0` (empty prefix) plus every `l <= i+1` whose prefix is increasing and whose last element is below `nums[j]` - exactly the valid ones, since `i` was shrunk until that holds. Each increasing suffix start is visited once, so the total is exact.

## Complexity

- **Time:** `O(n)` - `i` only decreases and `j` only decreases.
- **Space:** `O(1)`.

## Edge cases

- Already strictly increasing: all `n(n+1)/2` subarrays, including the whole array.
- All equal, e.g. `[6,6,6]`: 3 removals - the whole array, a suffix of two, a prefix of two.
- Strictly decreasing: removing everything or any piece that leaves one element; e.g. `[3,2,1]` gives 3.
- `n = 1`: 1.
- Removing the entire array always works, since the empty array is increasing, so the answer is at least 1.
