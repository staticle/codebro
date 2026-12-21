Choose exactly `k` workers, pay each at least their wage expectation, and pay everyone in proportion to quality - so all hired workers share one rate `r = pay / quality`. Minimize total cost. The naive trap is enumerating `C(n, k)` groups: hopeless for large `n`. The structure to exploit is that a group costs `r * sum(quality)`, where `r` must be at least every member's `wage[i] / quality[i]`.

## The key observation

For any hired group, `r` must be at least the maximum ratio in the group. Fix that "captain" - the worker with the maximum ratio - at ratio `r`. Every other member then has ratio at most `r`, and the cheapest group with captain ratio `r` is the `k` workers with the smallest qualities among all workers whose ratio is at most `r`. Sorting by ratio and sweeping lets a max-heap maintain exactly those `k` smallest qualities.

## Approach

- Build pairs `(wage[i] / quality[i], quality[i])` and sort by ratio ascending.
- Keep `heap` as a max-heap of qualities, `total` = sum of the qualities in it, `best = infinity`.
- For each worker `(r, q)` in sorted order: push `q` and add it to `total`.
- If the heap holds exactly `k` workers, candidate cost is `total * r`; update `best`, then pop the largest quality and subtract it to make room for the next worker.
- Return `best` as a float.

```text
workers = [(wage[i] / quality[i], quality[i]) for i in 0..n-1]
sort workers by ratio ascending
heap = max-heap
total = 0
best = infinity
for (r, q) in workers:
    heap.push(q)
    total += q
    if heap.size == k:
        best = min(best, total * r)
        total -= heap.pop()
return best
```

Every candidate is feasible: the `k` workers in the heap all have ratio at most `r`, so paying `r * quality` meets each wage, and pay is proportional to quality by construction. So `best` is never below the optimum. For the other direction, take an optimal group `G` and let `r*` be its maximum ratio, attained by some worker `w`. When the sweep reaches `w`, the heap holds the `k` smallest qualities among workers with ratio at most `r*`, so `total <= sum(quality in G)` and `total * r* <= cost(G)`. The candidate recorded at that step is at most the optimum, and since it is feasible it equals the optimum. Ties in ratio are harmless: equal ratios give the same rate.

## Complexity

- **Time:** `O(n log n)` - the sort dominates; each worker enters and leaves the heap at most once at `O(log k)` each.
- **Space:** `O(n)` for the sorted list, `O(k)` for the heap.

## Edge cases

- `k = 1`: the best candidate is the worker with the smallest wage, since `q * (w / q) = w`.
- Equal qualities: the ratio ordering decides, and the heap comparison still works.
- An expensive captain can still be optimal if their quality is tiny.
- Large ratios and qualities: accumulate in wide integers or doubles; the result is a float.
- Every worker passes through the heap, so no group is missed.
