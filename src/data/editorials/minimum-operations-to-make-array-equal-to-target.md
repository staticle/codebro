`nums` and `target` have equal length, and one operation adds or subtracts 1 on any subarray. With values up to $10^8$ and length $10^5$, simulating unit changes is hopeless: only the signed difference $d[i] = target[i] - nums[i]$ matters, and we need the fewest range operations that build it. The naive trap is fixing positions one at a time, which costs $\sum |d[i]|$ operations instead of sharing one operation across many positions.

## The key observation

Split $d$ into maximal runs of equal sign (a zero separates runs). Inside a positive run $v$ the minimum number of increment operations is the total positive variation
$$v_0 + \sum_{i>0} \max(0, v_i - v_{i-1}),$$
because position $i$ must be covered by at least $v_i$ increments, and each increase over the previous position needs that many fresh operations started, while operations can be nested to achieve the bound. Negative runs are mirror images using decrements. An operation spanning a sign change cannot help both sides - one unit would be wrong for one of them and need to be undone - so the costs of runs add up.

## Approach

The reference accumulates the run costs in one pass. Keep the previous signed difference $y$ and the current $x$. If $x$ and $y$ share a sign, the run continues and only growth beyond $|y|$ costs new operations, so add $|x| - |y|$ when it is positive. Otherwise a sign change or a zero starts a new run, so add the whole $|x|$.

```text
ans = abs(target[0] - nums[0])
for i from 1 to n - 1:
    x = target[i] - nums[i]
    y = target[i - 1] - nums[i - 1]
    if x * y > 0:
        if abs(x) > abs(y):
            ans += abs(x) - abs(y)
    else:
        ans += abs(x)
return ans
```

Invariant: after index $i$, `ans` equals the sum of run costs over the prefix $0..i$. Initially it is $|d[0]|$, the cost of the first run. A same-sign step keeps the run and adds exactly $\max(0, |x|-|y|)$; a sign change or a zero closes the old run and opens a new one costing $|x|$. Each run's cost is a lower bound and is attainable, and runs cannot share operations, so the final sum is the minimum.

## Complexity

- **Time:** $O(n)$ - one pass.
- **Space:** $O(1)$.

## Edge cases

- `nums == target` - every difference is zero, answer 0.
- A single element - answer $|d[0]|$.
- A zero in the middle splits runs: `[2,0,2]` costs 4, not 2.
- Opposite signs of equal magnitude, `[1,-1]`, cost 2: one increment and one decrement.
- Accumulate in 64-bit integers - the answer can reach about $10^{13}$.
