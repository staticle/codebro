You are given an array of positive integers and must return the largest perimeter of a polygon whose sides are distinct elements of the array, or `-1` if no polygon can be formed. The polygon condition is the only real constraint: once the chosen sides are sorted, a polygon exists exactly when the longest side is strictly smaller than the sum of the others. With `n` up to `10^5`, enumerating subsets is hopeless, and perimeters can reach `10^14`, so the running sum needs 64-bit arithmetic.

## The key observation

Sort `nums`. Suppose some subset `S` is a valid polygon and let `nums[t]` be its largest element. Every element of `S` has index at most `t`, and the polygon condition says `nums[t]` is smaller than the sum of the other elements of `S`, which is at most the sum of the first `t` elements. So the prefix `nums[0..t]` is also a valid polygon, and its perimeter is at least that of `S`, because it pairs `nums[t]` with the largest possible sum of smaller sides. Therefore an optimal polygon is always a prefix of the sorted array.

## Approach

Sort the array and build prefix sums `s[k] = nums[0] + ... + nums[k-1]`. A prefix of length `k` (`k >= 3`) is a polygon exactly when `s[k-1] > nums[k-1]`, i.e. the sum of all sides but the longest exceeds the longest. Scan every `k` from 3 to `n`, keep the maximum `s[k]` over the valid ones, and return it (or `-1` if none).

```text
sort(nums)
s[0] = 0
for i in 1..n:
    s[i] = s[i-1] + nums[i-1]
ans = -1
for k in 3..n:
    if s[k-1] > nums[k-1]:
        ans = max(ans, s[k])
return ans
```

After sorting, `s[k-1] > nums[k-1]` is exactly the polygon inequality for the first `k` elements, so every candidate recorded in `ans` is a realizable polygon. Conversely, let `S` be any valid polygon and let `nums[t]` be its largest side. The argument above shows the prefix of length `t+1` is valid and has perimeter at least that of `S`, and the scan visits `k = t+1`. Hence the maximum recorded perimeter is the global optimum. `-1` is returned only when no prefix of length at least 3 satisfies the inequality, which by the same argument means no polygon exists at all.

## Complexity

- **Time:** `O(n log n)` for the sort plus `O(n)` for the scan.
- **Space:** `O(n)` for the prefix sums (`O(1)` if a running sum is used).

## Edge cases

- Exactly three numbers: the single triple is the only candidate.
- No valid polygon, e.g. `[5,5,50]`: returns `-1`.
- Duplicate values: they are separate sides, and sorting keeps them adjacent.
- All sides equal: every prefix of length at least 3 is valid, so the whole array wins.
- Large values: the perimeter can exceed 32-bit range; use a 64-bit accumulator.
- Since all values are positive, prefix sums strictly increase, so the largest valid `k` also gives the largest perimeter.
