You may reverse the first `pre[i]` elements for `cost[i]`, any number of times, and want to sort a permutation of `0..n-1` for minimum total cost. Because costs are arbitrary, the naive traps are an unweighted BFS over permutations (it minimizes the number of reversals, not the price) and the classic "flip the maximum into place" greedy, which sorts quickly but not cheaply - and may be impossible when no prefix length matches.

## The key observation

`n <= 8` means at most `8! = 40320` arrangements: the whole state graph is tiny, but its edges carry different weights. That is exactly the setting for Dijkstra - shortest path over permutations with an edge `x -> reverse(x, pre[i])` of weight `cost[i]`.

## Approach

- Encode each arrangement as a tuple; the target is `(0, 1, ..., n-1)`.
- Keep a `dist` map and a min-heap of `(cost, state)`, seeded with `(0, start)`.
- Pop the cheapest entry; skip it if it is stale (`cost > dist[state]`).
- If it is the target, its distance is the answer.
- Otherwise relax every operation: `y = reverse(x[:k]) + x[k:]` for each `(k, w)` pair, pushing `d + w` when it improves `dist[y]`.
- If the heap empties, the target is unreachable: return `-1`.

```text
start = tuple(nums); target = (0..n-1)
dist = {start: 0}; pq = [(0, start)]
while pq not empty:
    d, x = pq.pop()
    if d > dist[x]: continue
    if x == target: return d
    for (k, w) in zip(pre, cost):
        y = reverse(x[0:k]) + x[k:]
        if d + w < dist.get(y, inf):
            dist[y] = d + w
            pq.push((d + w, y))
return -1
```

Dijkstra's invariant: when a state is popped with a non-stale distance, no path through the remaining heap can be cheaper - all edge weights are positive (`cost[i] >= 1`), so any unfinished path already costs at least the popped value. Hence the first pop of the target is its minimum cost, and every relaxation keeps `dist[y]` an upper bound realized by some concrete path. If the heap empties, every reachable state is final and the target was not among them, so `-1` is correct.

## Complexity

- **Time:** `O(n! * p * log(n!))` with `p = pre.length` - each of the at most `n!` states relaxes `p` edges through a heap.
- **Space:** `O(n!)` for the distance map and the heap.

## Edge cases

- Already sorted: 0, with no reversal at all.
- `pre = [1]` and unsorted: the only operation is a no-op, so `-1`.
- A prefix of length `n` reverses everything and can be essential (third example).
- Duplicate costs are harmless; `pre` is unique by the constraints.
- Reversing a prefix twice returns to the same state - Dijkstra simply never benefits from it.
- Many paths can reach one permutation; the map keeps only the cheapest.
