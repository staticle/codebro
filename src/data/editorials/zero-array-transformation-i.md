Given `nums` and ranges `queries[i] = [l, r]`, each query lets you decrement any subset of the indices inside `[l, r]` by one. Decide whether `nums` can become all zeros after using all queries. The trap is to simulate: at each query you would have to decide which indices to decrement, and a wrong greedy choice can strand a value; checking all subsets is exponential.

## The key observation

Forget the order. Index `i` can be decremented at most once per query that covers it, and the choices at different indices are independent (a query's subset may include `i` or not, freely). So the only question is whether each index receives enough total decrements: `nums[i] <= coverage(i)`, where `coverage(i)` is the number of queries whose range contains `i`. If that holds, decrement `i` in exactly `nums[i]` of its covering queries.

## Approach

Compute all coverages at once with a difference array: `d[l] += 1`, `d[r + 1] -= 1`, then the running prefix sum is the coverage at each index. Compare it with `nums[i]`.

```text
d = [0] * (n + 1)
for (l, r) in queries:
    d[l] += 1
    d[r + 1] -= 1
cover = 0
for i in 0..n-1:
    cover += d[i]
    if nums[i] > cover:
        return false
return true
```

Necessity: index `i` can only be decremented by queries covering it, one unit each, so its value must be at most its coverage. Sufficiency: when `nums[i] <= coverage(i)`, pick any `nums[i]` of the covering queries and include `i` in their subsets; each such choice is made per index and never conflicts with another index. After all queries, index `i` has been decremented exactly `nums[i]` times and is zero, for every `i`.

## Complexity

- **Time:** `O(n + q)` - one pass over the queries and one over the array.
- **Space:** `O(n)` for the difference array.

## Edge cases

- `nums` already all zero: true regardless of queries.
- A query ending at `n - 1`: `d[n] -= 1` must be written into the extra slot.
- Coverage exceeding the value: harmless, only the `>=` direction matters.
- Overlapping queries: capacities add, which the prefix sum handles.
- Values larger than any possible coverage: false.
