You start with `numBottles` full bottles. Drinking a full bottle gives one drink and one empty; exchanging `numExchange` empties gives one full bottle but raises `numExchange` by one, and you may not exchange several batches at the same price. Maximize the number of bottles drunk. The naive trap is batching: exchanging three empties at cost 1 does **not** give three bottles, so the only sane plan is one exchange at a time, cheapest first.

## The key observation

Drinking never hurts - a full bottle is worth nothing until it becomes a drink plus an empty - so drink everything immediately. After that the only decision is when to exchange, and since the price strictly increases with each exchange, an exchange you can afford now will never be cheaper later. Greedy "exchange whenever possible" is therefore optimal.

## Approach

The reference reuses one counter: after the initial drinks it holds the number of empties (`numBottles`), with `ans = numBottles` already counted. Each loop iteration pays the current price in empties, raises the price by one, counts the new drink, and returns one empty (the bottle just drunk). The loop ends when the empties no longer cover the price.

```text
drunk = numBottles
empty = numBottles
cost = numExchange
while empty >= cost:
    empty -= cost      # pay for one full bottle
    cost += 1          # the next exchange costs one more
    drunk += 1         # drink it
    empty += 1         # leaving one more empty
return drunk
```

Exchange order is irrelevant to what is reachable: after `r` exchanges the empties are `N + r - (c0 + (c0+1) + ... + (c0+r-1)) = N + r - r*c0 - r(r-1)/2`, regardless of when they happened, and the next exchange costs `c0 + r`. So `r` exchanges are feasible exactly when `N >= c0(r+1) + r(r-1)/2`, a right side that only grows with `r`: the feasible exchange counts form a prefix `0..t` and no strategy can exceed `t`. Greedy performs an exchange exactly while the next one is feasible, so it reaches `t` and drinks `N + t`, the maximum.

## Complexity

- **Time:** `O(sqrt(numBottles))` exchanges - the total empties paid grows quadratically, `t(t-1)/2 <= N`, and `N <= 100` here.
- **Space:** `O(1)`.

## Edge cases

- `numExchange > numBottles`: no exchange is possible, so the answer is `numBottles`.
- `numExchange = 1`: each exchange costs one empty and returns one, so empties stay flat while the price climbs; the loop still terminates because the price grows.
- The loop always terminates: `cost` increases every iteration.
- The new bottle must be drunk (and its empty counted) before testing again; otherwise the loop would undercount.
- `numBottles = 0` is not an input, but the loop would simply return `0`.
