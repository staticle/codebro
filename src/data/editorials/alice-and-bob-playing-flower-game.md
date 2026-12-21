Two lanes hold `x` and `y` flowers. Alice moves first; a turn removes exactly one flower from either lane, and the player who takes the last flower wins. Count pairs `(x, y)` with `x <= n`, `y <= m` where Alice wins. The trap is to look for strategy - there is none: the total number of moves is fixed at `x + y`, so the winner is decided by parity alone.

## The key observation

Each turn removes exactly one flower, so exactly `x + y` turns happen no matter how anyone plays, and the last turn wins. Alice takes turns 1, 3, 5, ..., so she wins exactly when `x + y` is odd - that is, when `x` and `y` have different parities. The game reduces to counting pairs with one odd and one even coordinate.

## Approach

Count odds and evens in each range and add the two mixed cases.

```text
oddN = (n + 1) // 2, evenN = n // 2
oddM = (m + 1) // 2, evenM = m // 2
return oddN * evenM + evenN * oddM
```

Correctness: a pair has odd sum exactly when exactly one coordinate is odd. The two products count `(odd x, even y)` and `(even x, odd y)`, which are disjoint cases, so their sum is the number of winning pairs. No game reasoning is needed beyond the fixed length of the game.

## Complexity

- **Time:** $O(1)$.
- **Space:** $O(1)$.

## Edge cases

- `n = m = 1`: the only pair is `(1,1)` with sum 2, so Alice loses - answer 0.
- `n = 1, m = 2`: `(1,1)` loses and `(1,2)` wins - answer 1.
- Large ranges: the count can reach $nm \approx 10^{10}$, so use 64-bit arithmetic.
- Both ranges even: each has equally many odds and evens, and half the pairs win.
