An index `i` is good when the $k$ values immediately before it are non-increasing and the $k$ values immediately after it are non-decreasing, for $k \le i < n-k$. With $n$ up to $10^5$, checking each candidate by scanning its two windows costs $O(nk)$ - quadratic when $k$ is large - so the checks have to be answered in constant time.

## The key observation

Both conditions are about runs: "the $k$ elements before `i` are non-increasing" holds exactly when the non-increasing run ending at `i-1` is at least $k$ long. Runs extend incrementally, so precompute for every index the length of the non-increasing run ending just before it, and the length of the non-decreasing run starting just after it.

## Approach

Let `decr[i]` be the length of the longest non-increasing run ending at `i-1`, and `incr[i]` the length of the longest non-decreasing run starting at `i+1`. Both are initialized to 1, since a single element is trivially ordered, and filled with two passes:

- `decr[i] = decr[i-1] + 1` when `nums[i-1] <= nums[i-2]`, else 1.
- `incr[i] = incr[i+1] + 1` when `nums[i+1] <= nums[i+2]`, else 1.

Then collect every `i` in $[k, n-k)$ with `decr[i] >= k` and `incr[i] >= k`.

```text
decr[0..n] = 1
incr[0..n] = 1
for i = 2 to n - 2:
    if nums[i - 1] <= nums[i - 2]:
        decr[i] = decr[i - 1] + 1
for i = n - 3 down to 0:
    if nums[i + 1] <= nums[i + 2]:
        incr[i] = incr[i + 1] + 1
ans = []
for i = k to n - k - 1:
    if decr[i] >= k and incr[i] >= k:
        ans.append(i)
return ans
```

By induction on `i`, `decr[i]` is exactly the length of the maximal non-increasing run ending at `i-1`: extending the run ending at `i-2` by `nums[i-1]` is possible precisely when `nums[i-1] <= nums[i-2]`, and otherwise `nums[i-1]` alone is the run. The mirrored induction gives the same for `incr`. Therefore `decr[i] >= k` is equivalent to the first condition and `incr[i] >= k` to the second. Restricting `i` to $[k, n-k)$ guarantees both windows of $k$ elements exist, and candidates are visited in increasing order, so the output is sorted.

## Complexity

- **Time:** $O(n)$ - two linear passes plus one filter pass.
- **Space:** $O(n)$ - two auxiliary arrays, plus the output.

## Edge cases

- `k = 1`: every interior index qualifies, since one element is always both non-increasing and non-decreasing.
- Strictly increasing array: `decr` stays 1 everywhere, so only `k = 1` finds indices.
- Strictly decreasing array: symmetric, `incr` stays 1.
- Equal neighbors: `<=` accepts equal values in both directions, so plateaus satisfy both conditions.
- `k = n / 2`: at most the middle index is checked.
- No good index: empty list, as in the second example.
