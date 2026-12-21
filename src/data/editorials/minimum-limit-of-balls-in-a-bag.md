We may split bags at most `maxOperations` times and want the smallest possible maximum bag size - the penalty. Values reach $10^9$ and there can be $10^5$ bags, so simulating splits or doing DP over the operation budget is hopeless. The trap is greedy splitting: always halving the largest bag looks natural but does not reliably minimize the final maximum within a fixed budget. The constraint that matters is that a larger penalty is never harder to satisfy, which is exactly the monotonicity binary search needs.

## The key observation

If every bag can be brought under a cap $p$ within the budget, the same plan works for any cap larger than $p$; feasibility is monotone in $p$. And the cheapest way to cap one bag of size $x$ is to cut it into $\lceil x/p \rceil$ pieces, which needs $\lceil x/p \rceil - 1 = \lfloor (x-1)/p \rfloor$ cuts - no plan with fewer pieces can have all pieces $\le p$.

## Approach

1. The answer lies in $[1, \max(nums)]$: a bag is always splittable down to size 1, and the maximum bag size never needs to exceed the largest initial bag.
2. Binary search that range: test `mid`.
3. Compute `ops = sum((x - 1) / mid for x in nums)` using integer division - the minimum cuts to cap every bag at `mid`.
4. If `ops <= maxOperations`, `mid` is feasible and the answer is at most `mid`, so set `hi = mid`. Otherwise the answer is strictly larger, so set `lo = mid + 1`.
5. Return `lo` when `lo == hi`.

```text
lo = 1, hi = max(nums)
while lo < hi:
    mid = (lo + hi) / 2          // integer division
    ops = 0
    for x in nums:
        ops += (x - 1) / mid     // integer division
    if ops <= maxOperations:
        hi = mid
    else:
        lo = mid + 1
return lo
```

For a fixed cap $p$, `ops(p)` is the minimum total number of cuts, so $p$ is feasible exactly when `ops(p) <= maxOperations`. Monotonicity means the feasible caps form a suffix of $[1, \max(nums)]$, and the binary search maintains the invariant that the answer lies in $[lo, hi]$: a feasible `mid` moves the upper bound down, an infeasible one moves the lower bound just past it. When the bounds meet, that single value is the minimum feasible penalty.

## Complexity

- **Time:** $O(n \log(\max(nums)))$ - each feasibility test is one pass over `nums`, and the range halves about 30 times for $10^9$.
- **Space:** $O(1)$ - only the bounds and the cut counter.

## Edge cases

- A huge budget drives the answer to 1, the smallest possible positive bag size.
- `nums = [9]`, 2 operations: 9 becomes 3 + 6, then 6 becomes 3 + 3, so the answer is 3.
- A single bag with no operations: the range collapses to its value.
- Divisible sizes: `(x - 1) / p` avoids overcounting when `x` is a multiple of $p$ - for `x = 6, p = 3` it gives 1 cut, not 2.
- The accumulated cuts can exceed 32 bits (up to $10^5 \cdot 10^9$), so use 64-bit arithmetic - the Java reference sums into a `long`.
- More operations than needed never hurts; the search still returns 1 at worst.
