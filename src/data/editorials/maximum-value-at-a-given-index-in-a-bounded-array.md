Construct a positive integer array of length $n$ whose adjacent entries differ by at most $1$, whose total is at most `maxSum`, and whose value at a given `index` is as large as possible; return that value. Both $n$ and `maxSum` reach $10^9$, so the array cannot be built explicitly, and trying every peak value one by one is too slow. The reference turns the decision "can the peak be $p$?" into an arithmetic formula and binary searches $p$.

## Approach

For a fixed peak $p$ at `index`, the cheapest valid array puts $p$ there and decreases by $1$ per step on each side until it hits $1$, then stays at $1$ (staying flat respects the difference bound and positivity). Its total is

$$\text{sum}(p-1,\ \text{index}) + \text{sum}(p,\ n-\text{index})$$

where `sum(x, cnt)` adds `cnt` terms $x, x-1, \dots$ floored at $1$:

- if $x \ge cnt$: the arithmetic series $(x + x - cnt + 1) \cdot cnt / 2$;
- otherwise: $1 + \dots + x$ plus $cnt - x$ ones, i.e. $(x+1) \cdot x / 2 + cnt - x$.

The left side has `index` terms starting at $p-1$; the right side has $n -$ `index` terms starting at $p$, including the peak itself.

This minimal total is nondecreasing in $p$, so binary search the largest feasible $p$ in $[1, maxSum]$:

```text
def total(p):
    return sum(p - 1, index) + sum(p, n - index)

lo, hi = 1, maxSum
while lo < hi:
    mid = (lo + hi + 1) // 2
    if total(mid) <= maxSum: lo = mid
    else: hi = mid - 1
return lo
```

Two facts justify it. First, `total(p)` is exactly the minimum sum over all valid arrays with `nums[index] = p`: moving $t$ positions away from the peak forces the value down by at most $t$ steps, so it is at least $\max(1, p-t)$, and the stair-step array attains every bound simultaneously. Second, feasibility is monotone, since a smaller peak has a no-larger minimal sum. The loop keeps `lo` feasible and `hi + 1` infeasible (the all-ones array shows $1$ is always feasible because $n \le$ `maxSum`), and the upper mid `(lo + hi + 1) // 2` avoids an infinite loop, so it returns the maximum feasible peak.

## Complexity

- **Time:** $O(\log \text{maxSum})$ - each check is a handful of arithmetic operations.
- **Space:** $O(1)$.

## Edge cases

- $n = 1$: the answer is `maxSum`.
- `index = 0` or `index = n - 1`: one side has zero terms and contributes $0$.
- `maxSum = n`: the peak is $1$.
- Small `maxSum` with a large $n$: the floor at $1$ dominates and the series formula switches to its second branch.
- Both branches of `sum` agree at $x = cnt$: each gives $(cnt+1) \cdot cnt / 2$.
