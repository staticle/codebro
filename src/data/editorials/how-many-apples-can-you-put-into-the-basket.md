The basket carries at most 5000 units and each apple has a positive weight. Maximize how many apples go in. With at most 1000 apples, the naive trap is a 0/1 knapsack over capacity - correct but `O(n * 5000)` and overkill - or grabbing apples in input order until the basket is full, which is order-dependent and can waste capacity early.

## The key observation

If some set of `t` apples fits, then the `t` lightest apples also fit: replace any chosen apple with a lighter unchosen one and the total only drops. So the answer is the largest `t` whose prefix sum in sorted order is at most 5000.

## Approach

Sort the weights ascending, accumulate them, and stop at the first index where the running sum exceeds 5000 - that index is the number of apples that fit. If the sum never exceeds the capacity, all apples fit.

```text
sort weight ascending
s = 0
for i = 0 to n - 1:
    s += weight[i]
    if s > 5000:
        return i
return n
```

Let `t` be the returned count. The first `t` apples have sum at most 5000 by construction, so `t` is achievable. Suppose `t + 1` apples could fit. Any `t + 1` apples weigh at least as much as the `t + 1` lightest, whose sum is the prefix at index `t` - but that prefix already exceeded 5000, a contradiction. Hence no larger set fits and the greedy count is optimal. Weights are positive, so the prefix sums are strictly increasing and the stopping point is well defined.

## Complexity

- **Time:** `O(n log n)` for the sort, then one linear scan.
- **Space:** `O(1)` extra - the sort is in place and only a running sum is kept.

## Edge cases

- All apples fit: the loop ends and returns `n`.
- Capacity exhausted mid-list: returns `i`, the count before the overflowing apple.
- A prefix summing to exactly 5000 still fits - the test is strict `>`.
- Equal weights: the order among them does not matter.
- Weights are at least 1, so the sum is monotone and no zero-weight apple can extend the prefix for free.
