Pick one integer from each of two different arrays and maximize their absolute difference. There are up to `10^5` arrays and `10^5` integers in total. The naive approach compares every pair of elements from different arrays, which is quadratic in the total size. The trap that survives even after optimization is using a global minimum and maximum that may come from the same array - the two picked numbers must come from *different* arrays - or updating the running minimum and maximum before computing the candidate distance, which would allow pairing an array with itself.

## The key observation

Each array is sorted ascending, so only its first and last elements matter: for any chosen element from another array, the farthest point in this array is one of its endpoints. Scanning the arrays left to right, keep `mi` and `mx` as the minimum and maximum seen in all *previous* arrays. For the current array, the best pair with an earlier array is the largest of `arr[0] - mi`, `mx - arr[0]`, `arr[-1] - mi`, `mx - arr[-1]`. Since `arr[0] <= arr[-1]`, the first is dominated by `arr[-1] - mi` and the last is dominated by `mx - arr[0]`, so `max(|arr[0] - mx|, |arr[-1] - mi|)` suffices. Then fold the current endpoints into `mi` and `mx`.

## Approach

- Initialize `ans = 0`, `mi = arrays[0][0]`, `mx = arrays[0][last]`.
- For every later array: compute `abs(arr[0] - mx)` and `abs(arr[last] - mi)`, update `ans`, then set `mi = min(mi, arr[0])` and `mx = max(mx, arr[last])`.
- Return `ans`.

```text
ans = 0
mi = arrays[0][0]
mx = arrays[0][last]
for arr in arrays[1:]:
    ans = max(ans, abs(arr[0] - mx), abs(arr[last] - mi))
    mi = min(mi, arr[0])
    mx = max(mx, arr[last])
return ans
```

The two absolute values cover all cross pairs between the current array and the previous ones: for a current element `e` and a previous element `p`, the distance is `max(e - mi, mx - e)`, and taking the endpoints `e = arr[0]` and `e = arr[-1]` covers the extremes because the distance is linear in `e` on each side. Ordering the update after the query is what enforces "two different arrays".

The invariant is that before processing array `t`, `mi` and `mx` are the minimum and maximum over arrays `0 .. t-1`, and `ans` is the best distance using only pairs among those arrays. The query examines every best pair that has one endpoint in array `t` and the other earlier, so after the update `ans` covers all pairs among `0 .. t`. By induction it is the global maximum when the scan ends. Every valid pair `(i, j)` with `i < j` is considered exactly when `j` is processed.

## Complexity

- **Time:** `O(m)` after reading the input - one constant-time step per array, where `m` is the number of arrays.
- **Space:** `O(1)` - four scalars.

## Edge cases

- Two arrays of one element each: returns their absolute difference.
- Identical arrays: returns `0`, since only different arrays may be paired.
- Negative values: absolute differences handle them, and `mi`/`mx` work unchanged.
- The current array lies entirely above the previous range: `arr[0] - mx` is positive and the absolute values still cover it via the other endpoint.
- One array contains everything: the scan still finds the best cross pair because `mi` and `mx` update only after the query.
- Unsorted input is not supported - the approach relies on first and last being the extremes.
