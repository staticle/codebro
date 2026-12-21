Choose at most two distinct machines whose total cost is strictly less than `budget` and maximize the total capacity. With `n` up to 10^5, checking all pairs is about 10^10 combinations - the naive trap. The structure to exploit: after sorting by cost, the partners affordable for a fixed machine form a contiguous window whose far end only moves inward.

## The key observation

Sort machines by cost. For machine `i`, a partner `j` is affordable exactly when `cost[i] + cost[j] < budget`; as `i` moves toward more expensive machines, the largest affordable index `j` never moves right. So a two-pointer sweep, paired with a structure that answers "best capacity among the remaining candidates" in logarithmic time, checks every pair that matters.

## Approach

Drop machines whose cost is already at least `budget` - they cannot be picked even alone. Sort the rest by cost, insert every `(capacity, index)` into a sorted set, and initialize the answer to the best single capacity. Sweep `i` from the cheap end: remove `i` from the set (it cannot pair with itself), shrink `j` from the top while `cost[i] + cost[j] >= budget`, removing those too-expensive entries, then pair `i` with the set's maximum capacity.

```text
arr = [(cost, cap) with cost < budget], sorted by cost
if arr empty: return 0
remain = sorted set of (cap, index) over all of arr
ans = max cap over arr
i, j = 0, len(arr) - 1
while i < j:
    remain.remove((cap_i, i))
    while i < j and cost[i] + cost[j] >= budget:
        remain.remove((cap_j, j)); j -= 1
    if remain not empty: ans = max(ans, cap_i + remain.max_cap)
    i += 1
return ans
```

For any valid pair `(i, k)` with `i < k`, look at the sweep when the outer pointer is `i`: the inner loop removes index `j` only when `cost[i] + cost[j] >= budget`, and since `cost[i] + cost[k] < budget`, index `k` is never removed before the pair is considered, so `remain`'s maximum capacity is at least `cap_k`. Conversely, every pair formed passed the strict `< budget` test, so nothing invalid is counted. The initial best-single covers the case where no pair fits; a fitting pair always beats any single machine because capacities are positive.

## Complexity

- **Time:** `O(n log n)` - one sort plus `O(log n)` sorted-set operations per pointer step.
- **Space:** `O(n)` for the sorted set.

## Edge cases

- No machine costs less than `budget`: return 0.
- Strictness: a pair summing exactly to `budget` is rejected; the shrink test uses `>= budget`.
- Equal costs: ties in cost are interchangeable - the window is defined by cost sums only.
- The best answer can be a single machine when no affordable pair beats it.
- `n = 1`: only the single-machine case applies.
