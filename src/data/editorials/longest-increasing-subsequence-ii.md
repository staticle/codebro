We are given `nums` and `k` and want the longest subsequence that is strictly increasing while every adjacent pair differs by at most `k`. With `n` and each value up to $10^5$, the textbook $O(n^2)$ LIS DP is far too slow. Patience sorting is the tempting shortcut, but keeping the smallest tail per length has no memory of the `k` window: it happily accepts a chain that jumps by more than `k`. The state must be indexed by the last value.

## The key observation

If `dp[x]` is the best length of a valid subsequence ending with value `x`, then a subsequence ending at `v` can only extend one ending in some `u` with $v-k \le u \le v-1$ (strictly increasing, gap at most `k`), or start fresh:

$$dp[v] = 1 + \max(dp[u] : v-k \le u \le v-1)$$

That is a range-maximum query followed by a point update on the value axis, so a segment tree over values $1..\max(nums)$ gives each element $O(\log V)$ work.

## Approach

Build a max segment tree indexed by value: leaves correspond to values, internal nodes keep the maximum of their range. Process `nums` left to right. For each value `v`, query the window `[max(1, v-k), v-1]`, then `cur = best + 1`, record it in the answer, and assign `cur` to leaf `v`.

Overwriting is safe: leaves only ever grow. If `dp[v]` was already `c`, the predecessor that produced it had value in the window and its leaf still holds at least `c-1`, so the new query returns at least `c-1` and the new value is at least `c`. The tree therefore always keeps the best value seen for each value.

```text
build max segment tree over values 1..max(nums), all zeros

query(u, l, r):                    // maximum on [l, r]
    if node u's range is inside [l, r]: return tree[u]
    res = 0
    if l <= mid: res = query(left child, l, r)
    if r > mid:  res = max(res, query(right child, l, r))
    return res

update(u, x, val):                 // assign leaf x
    if leaf: tree[u] = val; return
    descend toward x
    tree[u] = max(tree[left], tree[right])

answer = 0
for v in nums:
    cur = query(1, max(1, v - k), v - 1) + 1
    answer = max(answer, cur)
    update(1, v, cur)
return answer
```

Invariant: after processing a prefix of `nums`, every leaf `x` holds the length of the longest valid subsequence of that prefix ending in `x` (0 if none), and each internal node holds the maximum over its range. The all-zero base holds initially. For a new element `v`, any valid subsequence ending at `v` is either `[v]` alone or extends one ending in the window, so the recurrence is exact; the query returns precisely that maximum and the update records it. Since overwriting never lowers a leaf, no earlier state is lost, and the answer is the maximum over all leaves at the end.

## Complexity

- **Time:** $O(n \log V)$ - one window query and one point update per element, where $V = \max(nums) \le 10^5$.
- **Space:** $O(V)$ for the segment tree (the reference allocates $4V$ nodes).

## Edge cases

- `n = 1`: the query returns 0, so the answer is 1.
- `k = 1`: only consecutive integer values can chain.
- Equal values: the window `[v-k, v-1]` excludes `v`, so duplicates never extend each other.
- `v - k <= 0`: clamped to 1; the recursive query intersects it with the built range anyway.
- A gap larger than `k`: the chain restarts, as required.
