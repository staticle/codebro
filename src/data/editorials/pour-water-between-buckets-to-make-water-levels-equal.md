We can pour arbitrary (non-integer) amounts between buckets, but `loss` percent of everything poured is spilled. We want every bucket equal and as full as possible. The naive trap is to think the answer is the average scaled by the loss - it is not: only water that is actually moved loses volume, so buckets already at or above the target keep their water intact. A second trap is simulating pours; the optimum is a single level, best found numerically.

## The key observation

Fix a candidate level $v$. Buckets above $v$ can supply $\sum \max(x - v, 0)$ gallons. Buckets below $v$ need $\sum \max(v - x, 0)$ gallons *received*, and because only $1 - loss/100$ of each poured gallon arrives, the pourer must spend $\frac{100}{100 - loss}$ times that. So $v$ is feasible when supply ≥ inflated demand. Supply shrinks and demand grows as $v$ rises, so the predicate is monotone and the largest feasible $v$ can be binary searched.

## Approach

Binary search $v$ over $[0, \max(buckets)]$ while the interval is wider than $10^{-5}$, keeping the last feasible midpoint.

```text
check(v):
    supply = 0
    need = 0
    for x in buckets:
        if x >= v: supply += x - v
        else:      need += (v - x) * 100 / (100 - loss)
    return supply >= need

lo = 0
hi = max(buckets)
while hi - lo > 1e-5:
    mid = (lo + hi) / 2
    if check(mid): lo = mid
    else:          hi = mid
return lo
```

The invariant is that `check` is monotone: if level $v$ can be supplied, any lower level can too, because lowering the target only decreases the demand and increases the supply. The loop therefore keeps `lo` on the passing side and `hi` on the failing side, bracketing the optimum. At the boundary supply equals demand - if it strictly exceeded, a slightly higher level would still pass by continuity - so pouring exactly the demand from the surplus makes every bucket $v$, and no higher level is possible. The interval shrinks by half each step, so `lo` converges to within $10^{-5}$, matching the required tolerance.

## Complexity

- **Time:** $O(n \log(\text{range} / \epsilon))$ - about 33 passes over the buckets.
- **Space:** $O(1)$ beyond the input.

## Edge cases

- All buckets equal: every $v$ up to that value passes, answer is the common value.
- $loss = 0$: no spillage, the answer is the exact average.
- $loss = 99$: demand is inflated 100-fold; only buckets far above the target can help.
- A single bucket: it is already equal, the answer is its amount.
- Empty buckets mixed with full ones: the zeros need water and drag the level down.
