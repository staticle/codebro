We must cut `nums` into exactly `k` non-empty contiguous pieces so that the largest piece sum is as small as possible. All values are non-negative, which is the constraint that makes this tractable: sums never shrink as a piece grows, so a greedy scan can decide feasibility for a fixed cap. The naive trap is dynamic programming over every cut position - `O(k * n^2)` - or enumerating splits, which is exponential; another trap is assuming `k` pieces means the cap is `ceil(sum / k)`, which ignores that pieces cannot be rearranged and one element may exceed the average.

## Approach

Binary search the answer `mx` over `[max(nums), sum(nums)]`. The lower bound is necessary because the piece containing the largest element has at least that sum; the upper bound is always feasible with one piece.

Feasibility of a cap is decided greedily: scan left to right, keep a running sum, and start a new piece whenever adding the next element would exceed `mx`. The number of pieces the greedy scan needs is the minimum possible for that cap, because with non-negative values a piece can always be extended without hurting later pieces.

```text
check(mx):
    s = infinity; pieces = 0
    for x in nums:
        s += x
        if s > mx:
            s = x
            pieces += 1
    return pieces <= k

lo = max(nums); hi = sum(nums)
while lo < hi:
    mid = (lo + hi) // 2
    if check(mid): hi = mid
    else: lo = mid + 1
return lo
```

The running sum starts at infinity so the first element always opens a piece and `pieces` counts segments directly; `s = x` after the reset guarantees each segment is at most `mx` because `mx >= max(nums)`.

A cap is feasible iff greedy needs at most `k` pieces: if greedy needs fewer, extra cuts can split pieces further because `k <= len(nums)` (zeros allow cuts that do not raise the maximum); if greedy needs more, any other split needs at least as many. Feasibility is monotone in `mx`, so binary search lands on the smallest feasible cap, exactly the minimised largest sum.

## Complexity

- **Time:** `O(n * log(sum(nums) - max(nums) + 1))` - each check is one pass and the range halves.
- **Space:** `O(1)`.

## Edge cases

- `k = 1`: returns `sum(nums)`.
- `k = len(nums)`: returns `max(nums)`.
- Zeros: they allow extra cuts without raising the maximum, so `k` can exceed the number of non-zero elements.
- One element: `k = 1`, returns that element.
