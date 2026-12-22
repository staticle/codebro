Little A starts at player `0` and the message must reach player `n-1` after exactly `k` rounds, where each round follows one directed pair from `relation`. With `n <= 10`, `k <= 5` and at most 90 relations the state space is tiny, but the naive trap is a depth-first enumeration of all walks: many different prefixes end at the same player after the same number of rounds, so the same subproblem is solved over and over.

## The key observation

After `i` rounds the only thing that matters for the future is which player holds the message - not how it got there. So the number of ways can be aggregated per (rounds used, current player): if `f[i][b]` is the number of length-`i` walks ending at `b`, every relation `a -> b` adds `f[i-1][a]` to `f[i][b]`. The answer is `f[k][n-1]`.

## Approach

```text
f = (k+1) x n table of zeros
f[0][0] = 1
for i in 1..k:
    for (a, b) in relation:
        f[i][b] += f[i-1][a]
return f[k][n-1]
```

The reference processes one round at a time and relaxes every directed edge, which is exactly the recurrence above.

Induct on `i`. For `i = 0`, `f[0][0] = 1` is the empty walk at player `0` and `f[0][b] = 0` elsewhere, since with no rounds no move is possible. Assume `f[i-1]` counts walks of length `i-1` exactly. A walk of length `i` ending at `b` is uniquely a walk of length `i-1` ending at some `a` followed by one edge `a -> b`; the loop adds `f[i-1][a]` once per relation entry with target `b`, so `f[i][b]` counts every such walk exactly once. At `i = k` this is the number of `k`-round routes from `0` to `n-1`.

## Complexity

- **Time:** $O(k \cdot |relation|)$ - each round scans every relation once.
- **Space:** $O(k \cdot n)$ for the full table, reducible to $O(n)$ by keeping only the previous round.

## Edge cases

- No edge ever enters `n-1`: the answer stays `0`.
- Arriving early is not enough: a walk that reaches `n-1` in fewer rounds and leaves again only counts if it is back at round `k`.
- Cycles such as `0 -> 2 -> 0` are allowed and counted - players may be revisited.
- A player with several outgoing edges: each edge is a separate choice, and they are summed.
- `n = 2`: only `0 -> 1` edges matter; with `k = 2` and no edge out of `1` the answer is `0`.
- Duplicate relation entries would be relaxed twice, matching the reference's per-entry loop.
