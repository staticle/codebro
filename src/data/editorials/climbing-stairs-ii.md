You stand on step `0` of a staircase with steps `0..n` and want to reach step `n`. From step `i` you may jump to `i + 1`, `i + 2`, or `i + 3`, and landing on step `j` charges `costs[j] + (j - i)^2`: the step's own fee plus a quadratic penalty for the jump length. With `n <= 10^5` the shape of the answer is not obvious. The classic climbing-stairs trick (uniform steps, so only the last few landings matter) does not transfer, and greedy fails in both directions: always taking three-step jumps ignores that the quadratic term can make short hops cheaper, and always paying the cheapest landing fee ignores that a nearby step may be expensive. The fix is still a small-window DP, because the last jump spans at most three steps.

## Approach

- Let `f[i]` be the minimum cost to be standing on step `i`. Start with `f[0] = 0` and every other entry at infinity.
- Process `i` from `1` to `n`. Landing on step `i` always pays the step fee `costs[i - 1]` (steps are 1-indexed), plus `(i - j)^2` for the jump from `j`.
- Take the minimum over `j` in `{i - 3, i - 2, i - 1}` clipped to `j >= 0`: `f[i] = min(f[j] + costs[i - 1] + (i - j)^2)`.
- Return `f[n]`.

```text
f = array of n + 1 infinities; f[0] = 0
for i in 1 .. n:
    for j in max(0, i - 3) .. i - 1:
        f[i] = min(f[i], f[j] + costs[i - 1] + (i - j) ** 2)
return f[n]
```

The invariant is that after step `i` of the loop, `f[i]` is exactly the minimum cost of any path from step `0` to step `i`. It holds because any optimal path to `i` ends with a jump from one of the three preceding steps, and among those three candidates the DP already stores the optimal cost to each; adding the exact jump cost and taking the minimum reconstructs the best subpath. Every step is reachable, so no entry stays at infinity: single jumps from `0` onward always exist.

## Complexity

- **Time:** `O(n)` - each of the `n + 1` states examines a constant window of three predecessors.
- **Space:** `O(n)` for the DP array, shrinkable to three rolling variables without changing the recurrence.

## Edge cases

- `n = 1`: only the single jump `0 -> 1` exists, so the answer is `costs[0] + 1`.
- The window near the start must be clipped to `j >= 0`; steps `1` and `2` have fewer than three predecessors.
- A two-step jump can beat a three-step jump even when the fee is higher, since `(i - j)^2` is `4` versus `9` - never special-case the window size.
- Sums reach about `10^9` in the worst case; use a 64-bit accumulator in languages with fixed-width integers.
- `n == costs.length` per the constraints, so the DP never indexes past the array.