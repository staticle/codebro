Stones are given in increasing order and the frog must travel from the first stone to the last and back, landing on each stone at most once; the cost of a route is its longest jump, and we minimize that cost. A naive approach tries binary search with a feasibility simulation, or dynamic programming over which stones are used on the way out - but the structure makes all of that unnecessary. The answer depends only on gaps of two stones.

## The key observation

The round trip is two monotone paths that share only the endpoints: an increasing path from 0 to n-1 and a decreasing one back. Take any three consecutive stones `a = stones[i-2]`, `b = stones[i-1]`, `c = stones[i]`. Whichever path uses `b`, the other path must cross from one side of `b` to the other in a single jump, and since no stone lies strictly between `a` and `b` or between `b` and `c`, that jump has length at least `c - a`. If `b` is used by neither path, both crossings have that length. So every `c - a` is a lower bound. It is achievable by alternating: the outbound path takes even-indexed stones, the return path takes odd-indexed stones, so every jump spans exactly one or two stones and has length at most the largest two-stone gap.

## Approach

The reference is a one-liner scan: start with `stones[1] - stones[0]` (the only possible jump when there are exactly two stones) and take the maximum of two-apart gaps for every `i >= 2`.

```text
ans = stones[1] - stones[0]
for i in 2..n-1:
    ans = max(ans, stones[i] - stones[i-2])
return ans
```

The lower-bound argument covers every term: for `n = 2` the jump is forced, and for `i >= 2` no route can beat `stones[i] - stones[i-2]`. The alternating construction uses jumps `stones[i] - stones[i-2]` (plus the endpoint jump, which is no longer than one of them when `n >= 3`), so it attains the computed maximum. Hence the scan is exact, not just a heuristic.

## Complexity

- **Time:** $O(n)$ - a single pass over the stones.
- **Space:** $O(1)$ - one accumulator.

## Edge cases

- `n = 2`: the frog goes there and back over one gap; returns `stones[1] - stones[0]`.
- `n = 3`: the direct jump to the last stone and back is optimal, and the scan returns `stones[2] - stones[0]`.
- Odd or even `n`: the alternating construction handles both; the turnaround jump is bounded by a two-apart gap.
- Equal consecutive gaps: the maximum is that gap.
- Coordinates up to $10^9$: differences fit in signed 32-bit (below $2^{31}$), and the scan only compares them.
