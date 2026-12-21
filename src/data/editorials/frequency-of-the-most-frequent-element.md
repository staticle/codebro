We may increment array elements, at most `k` times total, and want one value to occur as often as possible. Increments only raise values, so bringing a group together means raising the smaller members up to the group's maximum.

The naive trap is to try every target value and every group size, which is $O(n^2)$, or to spend the budget greedily without a clear invariant. The constraint $n \le 10^5$ rules out the quadratic search.

## The key observation

Sort the array. If a group of $m$ elements is made equal, its natural target is the largest element in the group: raising everything to a smaller value is impossible, and raising to a larger value costs more. Moreover, for a fixed target index $i-1$, the cheapest $m$ elements to raise to it are the $m$ elements immediately to its left - replacing a chosen element by a larger unchosen one can only reduce the cost. So an optimal group is a contiguous window of the sorted array, and its cost is $m \cdot nums[i-1] - \text{sum(window)}$.

## Approach

Sort, build prefix sums, and binary search the answer $m$. The predicate `check(m)` scans every window of length $m$: the window ending at $i-1$ costs $m \cdot nums[i-1] - (s[i] - s[i-m])$, and the predicate succeeds if any window fits in `k`. Feasibility is monotone - if $m$ elements can be equalized, so can any smaller number by dropping elements - so binary searching for the largest feasible $m$ is valid.

```text
sort nums
s[0] = 0; for i in 1..n: s[i] = s[i-1] + nums[i-1]

check(m):
    for i in m..n:
        if nums[i-1] * m - (s[i] - s[i-m]) <= k:
            return true
    return false

lo = 1; hi = n
while lo < hi:
    mid = (lo + hi + 1) // 2
    if check(mid): lo = mid
    else: hi = mid - 1
return lo
```

For a window ending at $i-1$, the expression is exactly $\sum (nums[i-1] - nums[j])$, the increments needed to make all $m$ equal to the window maximum, and no cheaper target exists. If `check(m)` is true, frequency $m$ is achievable. Conversely, any achievable frequency $m$ comes from $m$ elements raised to some value $v$; the $m$ elements with the largest values at most $v$ form a window ending at some $i-1$, and their cost is no larger, so that window passes `check(m)`. Hence `check` is exact, and monotonicity makes the binary search return the maximum feasible $m$.

## Complexity

- **Time:** $O(n \log n)$ - the sort plus $O(\log n)$ checks of $O(n)$ each.
- **Space:** $O(n)$ for the prefix sums.

## Edge cases

- `k = 0`: the best is the largest multiplicity of an equal value; `check` accepts equal windows at cost 0.
- All elements equal: the answer is $n$.
- `k` large enough to equalize everything: also $n$; the binary search saturates.
- `n = 1`: the range $[1,1]$ returns 1.
- Duplicate values: windows may contain equal elements, costing 0 for those pairs.
- Costs can exceed 32-bit range ($10^5 \cdot 10^5$), so use 64-bit sums in fixed-width languages.
