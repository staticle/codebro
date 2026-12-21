Each operation deletes a strictly increasing subsequence, and the array must be emptied in the fewest operations, with $n \le 10^5$. The tempting greedy - repeatedly remove the longest increasing subsequence - is neither optimal nor cheap, and the answer is not the LIS length. It is the length of the longest non-increasing subsequence.

## The key observation

The removed subsequences partition the positions: within one operation, positions come in increasing index order with strictly increasing values. So we are covering the array with the minimum number of strictly increasing chains in the poset $i < j$ and $nums[i] < nums[j]$. By Dilworth's theorem the minimum chain cover equals the maximum antichain. Two positions are incomparable exactly when $i < j$ but $nums[i] \ge nums[j]$, so an antichain is a non-increasing subsequence, and the answer is its maximum length.

## Approach

Use the patience sorting trick with mirrored comparisons. Maintain `g` non-increasing: after a prefix, `g[k]` is the largest possible last value of a non-increasing subsequence of length $k+1$. For a new $x$, binary search the first index $l$ with `g[l] < x` - the shortest length that $x$ cannot extend. Replace `g[l]` with $x$ (a larger tail for the same length), or append when no such index exists. This is the usual LIS algorithm applied to negated values.

```text
g = []
for x in nums:
    l = 0
    r = len(g)
    while l < r:
        mid = (l + r) / 2
        if g[mid] < x:
            r = mid
        else:
            l = mid + 1
    if l == len(g):
        g.append(x)
    else:
        g[l] = x
return len(g)
```

The invariant holds by induction: `g` stays non-increasing because a length $k+2$ subsequence ending at $v$ has a length $k+1$ prefix ending at some $u \ge v$, so `g[k] >= g[k+1]`. The search finds the first tail below $x$; since `g[l-1] >= x`, replacing keeps the order and the new tail is better. If no tail is below $x$, then $x$ extends the longest subsequence. Hence `len(g)` is the longest non-increasing subsequence, which equals the minimum number of operations by the observation above.

## Complexity

- **Time:** $O(n \log n)$ - one binary search per element.
- **Space:** $O(n)$ for `g`.

## Edge cases

- Already increasing, e.g. `[1,2,3,4,5]` - one operation removes everything, answer 1.
- Strictly decreasing - every element needs its own operation, answer $n$.
- All equal, e.g. `[7,7,7]` - equal values cannot share a strictly increasing subsequence, answer 3.
- Duplicates mixed with a drop, `[2,2,1]` - answer 3.
