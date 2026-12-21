A subarray is stable when it has no inversion, i.e. it is weakly increasing; for each query `[l, r]`, count stable subarrays inside `nums[l..r]`. Checking every subarray per query is the trap - with many queries it is quadratic at best. The reference precomputes runs once and answers each query with two binary searches.

## Approach

Split `nums` into maximal weakly increasing runs, breaking wherever `nums[r] > nums[r + 1]` (and at the array end). A stable subarray must live entirely inside one run, and any sub-window of a run is stable. Record each run's start in `seg` and the prefix sums `s` of `k(k + 1) / 2` over run lengths. For a query, `i = upperBound(seg, l)` and `j = upperBound(seg, r) - 1` locate the runs whose starts fall in the window; runs `i..j-1` lie fully inside it, run `j` hangs off the right edge. The answer adds the partial prefix of length `a = seg[i] - l`, the full middle runs, and the partial suffix of length `b = r - seg[j] + 1`. If no start falls in the window (`i > j`), the whole query sits inside one run.

```text
seg = []          # start index of each run
s = [0]           # prefix sums of k*(k+1)/2 per run
l = 0
for r in 0..n-1:
    if r == n-1 or nums[r] > nums[r+1]:
        seg.append(l)
        s.append(s.last + (r - l + 1)*(r - l + 2) // 2)
        l = r + 1

for query [left, right]:
    i = upperBound(seg, left)
    j = upperBound(seg, right) - 1
    if i > j: ans = k*(k+1)/2 where k = right - left + 1
    else:
        a = seg[i] - left
        b = right - seg[j] + 1
        ans = a*(a+1)/2 + (s[j] - s[i]) + b*(b+1)/2
```

The invariant: `seg[t]` is the first index of run `t`, so `upperBound` splits the run list at the query boundaries exactly, and every stable subarray is counted once - wholly in a full middle run, wholly in the truncated first piece, or wholly in the truncated last piece.

## Complexity

- **Time:** `O(n + q log n)` - one linear build, two searches per query.
- **Space:** `O(n)` for `seg` and `s`.

## Edge cases

- Fully increasing input: one run, every query answers `k(k + 1) / 2`.
- Strictly decreasing input: every run has length `1`, and each query answers `k`.
- Equal neighbors do not break a run - stability only forbids strict inversions.
- Single-element queries and `l == r` return `1` through either branch.
- Run lengths reach `n`, so accumulate counts in 64-bit integers.