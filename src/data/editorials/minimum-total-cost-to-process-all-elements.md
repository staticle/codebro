You start with `k` resources and must process `nums` left to right; whenever your stock is below the current element you may top up by `k`, with the `j`-th top-up costing `j`. The naive trap is simulating one top-up at a time: with `k = 1` and `nums[i]` up to `10^9` over `10^5` elements, that is around `10^14` individual operations. The key observation collapses the cost model: the `j`-th top-up costs `j` no matter *when* it happens, so the total cost depends only on the total number of top-ups - it is always the triangular number `1 + 2 + ... + cnt` - and the problem reduces to finding the minimum `cnt`.

## Approach

Greedily, at each element buy exactly enough top-ups to cover the shortfall:

1. Keep `cur` = available resources and `cnt` = number of top-ups so far.
2. For element `x`, if `diff = x - cur > 0`, take `m = ceil(diff / k)` top-ups: `cur += m * k`, `cnt += m`.
3. Subtract `x` from `cur` and move on.
4. At the end, return `cnt * (cnt + 1) / 2` modulo `10^9 + 7`, reducing `cnt` modulo first to keep the square inside 64-bit range.

```text
cur = k
cnt = 0
for x in nums:
    diff = x - cur
    if diff > 0:
        m = ceil(diff / k)
        cur += m * k
        cnt += m
    cur -= x
cnt = cnt mod MOD
return cnt * (cnt + 1) / 2 mod MOD
```

The invariant is that after processing each element, `cur` is the smallest resource level any valid strategy could have at that point. By induction: a strategy's stock is `k + (top-ups used so far) * k - (sum processed)`, so a smaller prefix top-up count means a smaller stock; greedy uses the fewest top-ups consistent with affordability, so its stock is minimal and its running count is dominated by any other strategy's. Since costs are strictly increasing in the top-up index, a strategy with fewer total top-ups always pays strictly less, so the per-step minimum `m = ceil(diff / k)` - which is exactly what makes `x` affordable - yields the global minimum `cnt`.

## Complexity

- **Time:** `O(n)` - one pass with constant arithmetic per element.
- **Space:** `O(1)`.

## Edge cases

- `k` already covers every step: zero top-ups, cost `0` (the triangular number of `0`).
- `nums[i]` far exceeding `k`: several top-ups at one step, handled by the ceiling division.
- `cnt` can reach around `10^14`, so `cnt * (cnt + 1)` would overflow 64-bit integers: reduce `cnt` modulo `10^9 + 7` before squaring, and use 64-bit or big integers in the intermediate products, as the TypeScript reference does with `BigInt`.
- The answer is returned modulo `10^9 + 7`; the subtraction-free triangular formula keeps everything positive.