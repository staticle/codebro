Each operation takes one element $a$ and replaces it with $k$ positive pieces that sum to $a$, costing $k - 1$ operations. The goal is a non-decreasing array with the fewest operations. Trying all split counts per element is the trap: values reach $10^9$, so the number of pieces is unbounded and a per-value DP is far too slow. The useful direction is right to left: the already-sorted suffix tells each element the largest value its pieces may have.

## The key observation

Splitting an element is only ever forced by the element to its right. If the smallest piece at the left end of the sorted suffix is `mx`, then element $a$ must be split into pieces no larger than `mx`. With $k$ pieces the best (largest possible minimum) comes from balancing: the smallest piece is $\lfloor a/k \rfloor$, and feasibility is $k \ge \lceil a/mx \rceil$. Both the cost $k-1$ and the bound passed left get worse as $k$ grows, so the smallest feasible $k$ is always the right choice.

## Approach

Start with `mx = nums[-1]`. Walk left; if the current value already fits under `mx`, keep it whole and lower `mx` to it. Otherwise split it into $k = \lceil a/mx \rceil$ pieces, add $k-1$ operations, and set `mx = floor(a/k)` for the next element.

```text
ans = 0
mx = nums[n-1]
for i = n-2 down to 0:
    if nums[i] <= mx:
        mx = nums[i]
        continue
    k = ceil(nums[i] / mx)
    ans += k - 1
    mx = floor(nums[i] / k)
return ans
```

Invariant: after processing index `i`, `mx` is the smallest piece of `nums[i]` in a balanced split, and the suffix `nums[i..]` can be arranged non-decreasing with total cost `ans`, the whole suffix's leftmost value being exactly `mx`. A fitting element changes nothing. For a larger one, any valid arrangement needs every piece $\le mx$, hence at least $\lceil a/mx \rceil$ pieces; the reference uses exactly that many, spends the minimum operations, and its balanced split maximizes the minimum piece, giving the loosest possible bound to the left. By induction the final array is sortable and the cost is minimal.

## Complexity

- **Time:** $O(n)$ - one pass right to left.
- **Space:** $O(1)$ extra.

## Edge cases

- Already non-decreasing: every element fits, answer `0`.
- A single element: no operations, answer `0`.
- Strictly decreasing arrays force splits everywhere, and $k$ can exceed $10^9$; the arithmetic needs 64-bit integers.
- Equal neighbours: `<=` keeps the element whole, which is optimal.
- `[3,9,3]`: 9 splits into three 3s, then the final 3 anchors the suffix - two operations.
