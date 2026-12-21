`n` locks with required energy `strength[i]`; the sword gains the current factor `X` per minute, starts with `X = 1`, resets energy to 0 after each break, and increments `X`. The lock broken at position `j` therefore costs `ceil(strength / j)` minutes. With `n <= 80` the factors used are exactly `1..n`, and the trap is greedy assignment - giving the biggest factor to the biggest strength, or sorting - which is not optimal because of the ceilings: for `[3,4,1]` the best is 1 at factor 1, 4 at factor 2 and 3 at factor 3, totaling 4.

## The key observation

The breaking order is a permutation of the locks against the factors `1..n`, and the total time is the sum of `ceil(a[i] / j)` over the matching. That is a minimum-cost perfect matching in a bipartite graph, which the reference solves with min-cost max-flow (the Hungarian algorithm would do the same).

## Approach

- Source to each lock with capacity 1, cost 0.
- Lock `i` to factor `j` (`j = 1..n`) with capacity 1 and cost `(strength[i] - 1) // j + 1`, the integer form of `ceil(strength[i] / j)`.
- Each factor to the sink with capacity 1, cost 0.
- Push `n` units of flow with successive shortest augmenting paths: Dijkstra on reduced costs using node potentials, accumulating the cost.

```text
s = 2n, t = 2n + 1
for i in 0..n-1:
    add s -> i         cap 1, cost 0
    add i+n -> t       cap 1, cost 0
    for j in 1..n:
        add i -> j-1+n cap 1, cost (a[i]-1)//j + 1

flow, cost = min_cost_flow(s, t, limit = n)
return cost
```

Any integral flow of value `n` decomposes into `n` paths `s -> lock -> factor -> t`, and the capacity-1 edges force each lock and each factor to be used exactly once: a perfect matching. A path's cost is precisely the minutes needed for that lock at that factor, so the flow cost equals the total time of the corresponding breaking order. Every order is such a matching and vice versa, so the minimum flow cost is the minimum time. Successive shortest paths with potentials is correct because reduced costs stay non-negative, so each augmentation follows a cheapest path and reaches min-cost flow after `n` units.

## Complexity

- **Time:** `O(n^3 log n)` - `O(n^2)` edges, `n` Dijkstra runs on the dense residual graph.
- **Space:** `O(n^2)` for the residual graph.

## Edge cases

- `n = 1`: only factor 1, so the time is `strength[0]`.
- Equal strengths: any assignment ties.
- Factor larger than strength: the cost is 1, since at least one minute is always needed.
- Large strengths: costs fit comfortably in 64-bit integers (at most `80 * 10^6`).
- `strength[i] = 1`: one minute at any factor.
