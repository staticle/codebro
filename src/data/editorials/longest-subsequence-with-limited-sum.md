For each query, return the maximum length of a subsequence of `nums` whose sum is at most that query. With n and m up to 1000, trying all subsequences per query is 2^n - the trap - but the order-preserving definition hides the fact that order is irrelevant to a sum constraint.

## The key observation

If some subsequence of length `t` has sum at most `q`, then the `t` smallest elements of `nums` have a sum no larger, so they fit too. Hence the optimal subsequence for every query is always a prefix of the sorted array: sort `nums`, and the answer is the largest length whose prefix sum is `<= q`. One sort serves all queries.

## Approach

- Sort `nums` ascending.
- Build prefix sums `s` of lengths 1..n: `s[i]` is the sum of the first `i+1` elements.
- For each query `q`, binary search: `bisect_right(s, q)` returns how many prefix sums are `<= q`, which is exactly the largest feasible length because `s` is strictly increasing (all values are positive).
- The Java reference calls `Arrays.binarySearch(s, q + 1)`: a hit at index `j` means `j` prefixes are `<= q`, and a miss returns the insertion point as `-j - 1`, the same count.

```text
sort(nums)
s = []
total = 0
for x in nums:
    total += x
    s.append(total)
answer = []
for q in queries:
    answer.append(bisect_right(s, q))
return answer
```

Fix a query `q` and let `t` be the true answer. If `t = 0`, then even the smallest element exceeds `q`, so no prefix sum is `<= q` and the count is 0. Otherwise `s[t-1] <= q`, and when `t < n` the next sum is `s[t] > q`, because otherwise the prefix of length `t+1` would also be feasible. Since `s` is increasing, exactly `t` entries are `<= q`, so the count returned by `bisect_right` equals `t`. This also shows the greedy choice is forced, not just convenient: any longer subsequence has sum at least the corresponding prefix.

## Complexity

- **Time:** `O(n log n + m log n)` - one sort, then one binary search per query.
- **Space:** `O(n)` for the prefix sums.

## Edge cases

- A query smaller than every element: the answer is 0 (the empty subsequence).
- A query at least the total sum: the answer is n.
- Duplicates: sorting groups equal values, and `bisect_right` still returns the largest feasible length.
- A query exactly equal to a prefix sum: `bisect_right` includes it, which is correct.
- `n = 1`: the answer is 1 or 0 depending on whether the single element fits.
- Values are positive, so prefix sums strictly increase; even if zeros were allowed, `bisect_right` would still count the entries `<= q` correctly.
