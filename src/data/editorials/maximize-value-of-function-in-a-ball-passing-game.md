The array `receiver` defines a functional graph: from player `i` the ball moves to `receiver[i]`, forever. Starting at `i`, after `k` passes the score is the sum of every touched index - `i`, `receiver[i]`, ..., `receiver^k[i]` - counting repetitions. Maximize over all starting players. With `k` up to `10^10`, simulating the passes is `O(k)` per start, hopeless; even finding the cycle per start is too slow when repeated for every player.

## The key observation

The walk is a path in a graph where every node has out-degree one, and we need a prefix sum along `k + 1` steps for every start. That is exactly what binary lifting is for: precompute, for each node and each power of two `2^j`, where the ball lands after `2^j` passes and how much score those steps contribute, then assemble any `k` from its bits.

## Approach

Keep two tables of size `n x m`, with `m = bit_length(k)`:

- `f[i][j]` = the player reached after `2^j` passes starting from `i`.
- `g[i][j]` = the sum of the indices of the first `2^j` touched players starting at `i` (the start included, the endpoint excluded).

The bases are `f[i][0] = receiver[i]` and `g[i][0] = i`. Doubling halves the block: the first `2^(j-1)` steps end at `f[i][j-1]`, so

- `f[i][j] = f[f[i][j-1]][j-1]`
- `g[i][j] = g[i][j-1] + g[f[i][j-1]][j-1]`

For each start, walk the set bits of `k` from low to high, accumulating `t += g[p][j]` and moving `p = f[p][j]`. The final score is `t + p`: after all passes, `p` is the last touched player, the one the sum so far excludes.

```text
m = bit_length(k)
f[i][0] = receiver[i], g[i][0] = i        for all i
for j in 1..m-1:
    for i in 0..n-1:
        f[i][j] = f[f[i][j-1]][j-1]
        g[i][j] = g[i][j-1] + g[f[i][j-1]][j-1]

ans = 0
for i in 0..n-1:
    p = i, t = 0
    for j in 0..m-1:
        if k has bit j set:
            t += g[p][j]
            p = f[p][j]
    ans = max(ans, t + p)
return ans
```

The base case is exact: one pass touches only the start, and lands on `receiver[i]`. Inductively, a block of `2^j` steps is two consecutive blocks of `2^(j-1)`; the score splits as the sum of the two halves, and the endpoint of the first half is the start of the second - which is precisely the recurrence. Assembling `k` from its binary representation applies disjoint blocks back to back, so by the same argument `t` is the sum of the first (number of processed passes) touched players and `p` is the player after those passes. Adding `p` once at the end accounts for the `(k+1)`-th touched player. Taking the maximum over all starts completes the proof.

## Complexity

- **Time:** `O(n log k)` to build the tables plus `O(n log k)` to evaluate every start.
- **Space:** `O(n log k)` for the two tables.

## Edge cases

- `k = 1`: the score is `i + receiver[i]`.
- Self-loop `receiver[i] = i`: the score is `(k + 1) * i`.
- Cycles longer than `k`: no repetition occurs.
- Repeated entries in `receiver`: many starts may share a suffix, which is fine - each is evaluated independently.
- Large `k`: the score can reach about `10^15`, so 64-bit arithmetic is required.
- Player `0` contributes nothing, but a start at `0` can still be optimal.
