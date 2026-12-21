Fruits sit at sorted positions on a line, and a walk of at most `k` steps may collect everything at the positions it reaches. Trying every turn point, or running a DP over positions and step counts, is too much for `n, k` up to `10^5`/`2 * 10^5`. The useful shape is an interval: any walk collects fruits from a contiguous block of sorted positions, and the cheapest way to cover that block has a closed form.

## The key observation

To harvest every fruit position in `[p_i, p_j]`, the minimum number of steps is

`(p_j - p_i) + min(|startPos - p_i|, |startPos - p_j|)`.

Walk to the nearer endpoint first, then traverse the whole interval. Every position between the endpoints is passed, so nothing inside is missed, and going beyond the interval cannot help. Conversely, any route's harvested positions lie inside the interval it walked, so an optimal harvest can be represented by some interval satisfying this cost bound.

## Approach

Use a sliding window `[i, j]` over the sorted fruits and maintain `s`, the sum of amounts inside it. For each `j`, add `fruits[j]`. While the interval's cost exceeds `k`, remove `fruits[i]` and advance `i`. Then update the answer with `s`.

Because amounts are positive, for a fixed `j` the smallest valid `i` gives the largest sum among valid intervals ending at `j`. As `j` advances, that smallest valid `i` never moves left: expanding an interval never decreases its covering cost. The window therefore processes each fruit at most twice.

```text
ans = 0
i = 0
s = 0

for j from 0 to n-1:
    s += fruits[j].amount
    while i <= j and
          fruits[j].position - fruits[i].position
          + min(abs(startPos - fruits[i].position),
                abs(startPos - fruits[j].position)) > k:
        s -= fruits[i].amount
        i += 1
    ans = max(ans, s)

return ans
```

The invariant is that `s` is the total amount in `[i, j]`, and every interval ending at `j` with start before `i` is infeasible. Since all amounts are positive, `[i, j]` dominates every other feasible interval ending at `j`. Every feasible interval is considered at its right endpoint, so the maximum over `j` is the global optimum.

## Complexity

- **Time:** `O(n)` - each fruit enters and leaves the window once.
- **Space:** `O(1)` extra beyond the input.

## Edge cases

- `k == 0`: only a fruit exactly at `startPos` can be harvested; an interval at that position has cost zero.
- No fruit is reachable: the window becomes empty and the answer stays `0`.
- The start lies outside all fruits: the cost simplifies to walking to the nearer end and then across.
- The start lies inside the interval: the nearer endpoint is whichever side is closer.
- One fruit: the window either contains it or not.
- A large `k`: the window may cover every fruit.
- Positions are unique and sorted, and amounts are positive, which the sliding-window argument relies on.
