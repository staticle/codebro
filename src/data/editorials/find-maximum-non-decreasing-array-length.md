Merging a subarray into its sum is exactly choosing a partition of the array into consecutive segments, with the final array being the segment sums. We want the maximum number of segments whose sums are non-decreasing. The naive DP over the last split point is `O(n^2)`, and `n` is `10^5`, so we need `O(n log n)`. The key is a greedy exchange: for a fixed prefix and a fixed number of segments, the partition with the smallest last segment dominates, because it leaves the most room for whatever comes next.

## The key observation

Let `f[i]` be the maximum number of segments for the prefix of length `i`, and `last[i]` the minimum possible last-segment sum among partitions achieving `f[i]`. A new segment `nums[j..i-1]` can follow the optimal partition of `j` when `s[i] - s[j] >= last[j]`, i.e. `s[j] + last[j] <= s[i]`. Since `f` is non-decreasing (extending the last segment never lowers the count), the largest feasible `j` is always the best choice, and it also minimizes the new last sum `s[i] - s[j]`.

## Approach

- Compute prefix sums `s`.
- Maintain `pre[u]`: the largest `j` known to be feasible at `u`. When index `j` becomes known, it is written at `t = lower_bound(s, s[j] + last[j])`, the first prefix where it works; a running prefix maximum then spreads it to every later index.
- Process `i = 1..n`: first `pre[i] = max(pre[i], pre[i-1])`, then `f[i] = f[pre[i]] + 1` and `last[i] = s[i] - s[pre[i]]`, then write `pre[t] = i` for `t = lower_bound(s, 2*s[i] - s[pre[i]])`.
- Return `f[n]`.

```text
s = prefix sums, s[0] = 0
f[0..n] = 0
pre[0..n+1] = 0
for i in 1..n:
    pre[i] = max(pre[i], pre[i - 1])
    f[i] = f[pre[i]] + 1
    t = first index with s[t] >= 2 * s[i] - s[pre[i]]
    pre[t] = i
return f[n]
```

At the start of step `i`, `pre[i]` equals the largest `j < i` with `s[j] + last[j] <= s[i]`: each `j` writes itself at `t_j = lower_bound(s, s[j] + last[j])`, and the prefix maximum collects exactly `max { j : t_j <= i }`, which is the feasible set because `s` is strictly increasing. Thus `f[i]` is optimal by the observation above, and `last[i]` is minimal among optimal partitions. Induction on `i` establishes both claims simultaneously, and `f[n]` is the answer.

## Complexity

- **Time:** `O(n log n)` - one binary search per index.
- **Space:** `O(n)` for `s`, `f` and `pre`.

## Edge cases

- Already non-decreasing: answer `n`.
- `[5, 2, 2]`: answer 1, since only the whole array merges into a non-decreasing single element.
- Single element: answer 1.
- Duplicate values are fine; non-decreasing allows equality.
- Prefix sums reach `10^10`, so they need 64-bit integers (the Java reference uses `long`).
