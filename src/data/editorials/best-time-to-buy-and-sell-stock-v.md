You may make at most `k` transactions on `prices`, each one either normal (buy first, sell later) or short (sell first, buy back later), and each transaction must be completed before the next begins. The trap is enumerating trades day by day: the number of choices is exponential, and the same day can play opposite roles in different trades. What survives every choice is small: on any day you are flat, holding a bought stock, or holding a short position, and each opened transaction consumes one of the `k` slots.

## Approach

The reference runs a DP over days, transaction slots and these three states: `0` flat, `1` long (bought, waiting to sell), `2` short (sold, waiting to buy back). Opening a transaction moves from `0` with one fewer slot: buying costs `prices[i]` (state `1`), selling short earns `prices[i]` (state `2`). Closing returns to `0`: selling a long adds `prices[i]`, buying back a short subtracts it. Day `0` seeds open positions at every slot count, and the answer is the flat state after the last day with `k` slots.

```text
f[i][j][0] = best profit through day i using at most j slots, flat
f[i][j][1] = ... holding a long position   f[i][j][2] = ... holding a short
base: f[0][j][0] = 0, f[0][j][1] = -prices[0], f[0][j][2] = prices[0]  for j >= 1
for i = 1 .. n-1:
    for j = 1 .. k:
        f[i][j][0] = max(f[i-1][j][0], f[i-1][j][1] + prices[i], f[i-1][j][2] - prices[i])
        f[i][j][1] = max(f[i-1][j][1], f[i-1][j-1][0] - prices[i])
        f[i][j][2] = max(f[i-1][j][2], f[i-1][j-1][0] + prices[i])
return f[n-1][k][0]
```

The invariant is that `f[i][j][s]` is the maximum profit after deciding days `0..i`, having opened at most `j` transactions, ending in state `s`. Every valid plan is a path through these states, because a transaction opens from `0` and closes back into `0`, and openings never exceed `j`. Conversely every path is realizable: a position opens only from yesterday's flat state, so a transaction cannot be closed and reopened on the same day, exactly as the statement requires. Taking the maximum over carrying, closing and opening keeps the best option at each state, and finishing in `0` discards incomplete trades.

## Complexity

- **Time:** `O(n * k)` - each of the `n * k` states has `O(1)` transitions.
- **Space:** `O(n * k)` as written; rolling the day dimension gives `O(k)`.

## Edge cases

- Falling prices: short transactions capture the drop, e.g. `[5, 1]` with `k = 1` gives `4`.
- Rising prices: normal transactions are chosen instead.
- `k` at the maximum (`n / 2`): every profitable swing fits, and the DP still runs in `O(n * k)`.
- No profitable trade: the flat state carries `0` forward.
- A day may be the close of one trade or the open of the next, never both - opening reads the previous day's flat state.
- Prices up to `10^9`: profit fits comfortably in 64-bit; the C++ and Java references use `long long`.
