You have monsters with powers `power[i]`. You start with 0 mana and gain `gain` mana per day, where `gain` starts at 1 and increases by 1 after each kill. Killing a monster requires mana at least its power, resets mana to 0 and happens at most once per day. Return the minimum number of days to kill everything. With `1 <= power.length <= 17`, the intended solution is a bitmask DP over which monsters are still alive - enumerating kill orders is at most `17!`, far too many, but there are only `2^17` subsets.

## The key observation

The gain after killing some set depends only on how many monsters are dead, not which ones: `gain = 1 + (number killed)`. Since mana always starts a kill attempt at 0, defeating a monster of power `x` with gain `g` takes exactly `ceil(x / g)` days - `(x + g - 1) // g` - and whenever the mana is enough, killing immediately is optimal: waiting only delays the gain increase.

## Approach

Let `mask` be the set of monsters still alive. Then `gain = 1 + (n - popcount(mask))`, and `f(mask)`, the minimum days to clear exactly `mask`, satisfies

`f(mask) = min over i in mask of f(mask ^ (1 << i)) + ceil(power[i] / gain)`,

with `f(0) = 0`. The reference memoizes this recursion and starts from the full mask.

```text
memo = {}
f(mask):
    if mask == 0:
        return 0
    if mask in memo:
        return memo[mask]
    gain = 1 + (n - popcount(mask))
    best = infinity
    for i in 0 .. n - 1:
        if mask has bit i:
            best = min(best, f(mask ^ (1 << i)) + ceil(power[i] / gain))
    memo[mask] = best
    return best

return f((1 << n) - 1)
```

The invariant is that `f(mask)` is the minimum number of days to defeat all monsters in `mask`, having already killed the complement. Consider the last monster `i` killed: before it, the alive set is `mask ^ (1 << i)`, and by induction that takes `f` days; then `i` needs `ceil(power[i] / gain)` more days because exactly `n - popcount(mask)` monsters are dead and gain is fixed at that point. Minimizing over the choice of `i` covers every possible order. Conversely, each candidate order is realizable - days are integer and mana resets after each kill - so the minimum is exact.

## Complexity

- **Time:** `O(2^n * n)` - at most `2^17 * 17` transitions.
- **Space:** `O(2^n)` for the memo table plus `O(n)` recursion depth.

## Edge cases

- `n == 1`: the answer is simply `power[0]`, since gain is 1.
- Duplicate powers: the DP treats the monsters as distinct bits but yields the same minimum.
- Very large powers (`10^9`): day counts fit comfortably in 64-bit or even 32-bit integers.
- Killing a weak monster first raises gain sooner and can beat killing a strong one first - the DP explores both orders, which is exactly why a greedy order is unsafe.
- `gain` never exceeds `n`, the maximum number of kills.
