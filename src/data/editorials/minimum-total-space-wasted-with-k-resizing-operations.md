A dynamic array must hold `nums[t]` elements at time `t`, so its size at that time is at least `nums[t]`; the wasted space is the difference, summed over all times. We may resize at most `k` times (the initial size is free). Minimize the total waste, with $n \le 200$ and values up to $10^6$. The naive trap is to guess a single size, or to resize greedily whenever the demand rises - future demands decide whether resizing now pays off, so the choice is global.

## The key observation

Between two resizes the size is constant, so a plan splits the timeline into at most $k+1$ contiguous segments, each served by one size. For a segment $[i, j]$ the best constant size is exactly $\max(nums[i..j])$: smaller is invalid, larger wastes more. Its cost is

$$g(i,j) = \max(nums[i..j]) \cdot (j-i+1) - \sum_{t=i}^{j} nums[t].$$

## Approach

Precompute $g$ for all $O(n^2)$ segments, then run a DP over prefixes and segment counts:

- `f[i][j]` = minimum waste covering the first $i$ elements with exactly $j$ segments;
- `f[0][0] = 0`, everything else infinity;
- `f[i][j] = min over h < i of f[h][j-1] + g(h, i-1)`.

The answer is `f[n][k+1]`, using `k += 1` as the reference does.

```text
k = k + 1
for i in 0..n-1:
    s = 0, mx = 0
    for j in i..n-1:
        s += nums[j]
        mx = max(mx, nums[j])
        g[i][j] = mx * (j - i + 1) - s
f[0][0] = 0, all other f = infinity
for i in 1..n:
    for j in 1..k:
        for h in 0..i-1:
            f[i][j] = min(f[i][j], f[h][j-1] + g[h][i-1])
return f[n][k]
```

Every plan with at most $k$ resizes induces such a partition, and its waste is at least the DP cost of that partition because each segment's size is at least its maximum. Conversely every DP partition is realizable: set the size to each segment's maximum, which uses at most $j-1 \le k$ resizes. Splitting a segment never increases cost (the two maxima are at most the shared size), so allowing exactly $k+1$ nonempty segments loses nothing compared to fewer, and $k \le n-1$ guarantees enough elements. Hence the DP minimum equals the true minimum.

## Complexity

- **Time:** $O(n^2)$ for $g$ plus $O(k n^2)$ for the DP.
- **Space:** $O(n^2 + nk)$.

## Edge cases

- `k = 0`: one segment, cost $\max(nums) \cdot n - \sum nums$.
- `k = n - 1`: every element alone, cost $0$.
- `n = 1`: cost $0$ for any $k$.
- All demands equal: cost $0$ even without resizing.
- A split where both sides keep the same size counts as a segment boundary in the DP but not as a real resize; that is harmless because the budget is "at most `k`".
