Hire exactly `k` workers. In each session the eligible pool is the first `candidates` remaining workers plus the last `candidates` remaining workers; take the cheapest, breaking ties by smallest index. `n` reaches 10^5. The naive trap is rescanning both pools per hire, `O(k * candidates)`; another is refilling from the wrong side after a hire, or ignoring the index tie-break.

## The key observation

The pools are two contiguous fronts of the remaining array, so one min-heap keyed by `(cost, index)` over both fronts is enough: pop the winner, add its cost, then refill from the front it came from. If `2 * candidates >= n`, the two fronts cover every worker, so each session simply takes the globally cheapest remaining - the answer is the sum of the `k` smallest costs.

## Approach

- If `2 * candidates >= n`, sort a copy of `costs` and return the sum of the first `k`.
- Otherwise push `(costs[i], i)` for `i` in the first `candidates` and for `i` in the last `candidates`, then heapify. Keep `l = candidates` (next left worker) and `r = n - candidates - 1` (next right worker).
- Repeat `k` times: pop `(cost, i)` and add `cost` to the total. If `l <= r`, refill: if `i < l` push `(costs[l], l)` and increment `l`, else push `(costs[r], r)` and decrement `r`.
- Return the total.

```text
if 2 * candidates >= n:
    return sum(smallest k of costs)

heap = [(costs[i], i) for i in 0..candidates-1]
     + [(costs[i], i) for i in n-candidates..n-1]
heapify(heap)
l = candidates
r = n - candidates - 1
total = 0
repeat k times:
    cost, i = pop(heap)
    total += cost
    if l > r:
        continue
    if i < l:
        push(heap, (costs[l], l)); l += 1
    else:
        push(heap, (costs[r], r)); r -= 1
return total
```

The invariant is that the heap holds exactly one entry per eligible worker: the remaining workers in the first `candidates` positions and in the last `candidates` positions. Popping the minimum tuple takes the cheapest worker and, among equal costs, the smallest index - exactly the hiring rule. A worker from the left front has index `< l` and one from the right front has index `> r` (the fronts are disjoint when `2 * candidates < n`), so the `i < l` test identifies the side, and pushing the next index from that side restores the invariant. Summing `k` pops is therefore the prescribed total. In the shortcut case every remaining worker is eligible, so each session takes the global minimum.

## Complexity

- **Time:** `O(n log n + k log n)` - heap initialization plus `k` pops and pushes; the shortcut sorts once.
- **Space:** `O(n)` - the heap holds at most `2 * candidates` entries.

## Edge cases

- `k = n`: every worker is hired, so the total is the sum of all costs.
- `candidates >= n / 2`: the shortcut also prevents the same worker from being pushed twice when the two pools overlap.
- `candidates = 1`: the heap always holds the two boundary workers.
- Ties in cost: the `(cost, index)` tuple enforces the smallest-index rule - in `[3, 2, 7, 7, 1, 2]` with `candidates = 2`, after index `4` (cost `1`) is hired, indices `1` and `5` both cost `2` and index `1` wins.
- Fewer than `candidates` workers remain (`l > r`): no refill, just keep popping.
