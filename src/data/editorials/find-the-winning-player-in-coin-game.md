`x` coins are worth 75 and `y` coins are worth 10. Players alternate, Alice first, taking coins totalling exactly 115; a player who cannot do so loses. Both counts are at most 100, so simulating the game is cheap - the real question is what a move actually is. The trap is assuming the players have meaningful choices: solving `75a + 10b = 115` over non-negative integers gives `15a + 2b = 23`, so `a` is odd and the only solution is `a = 1, b = 4`.

## The key observation

Every legal move consumes exactly one 75-coin and four 10-coins. Hence the game always lasts exactly `t = min(x, y // 4)` moves no matter how anyone plays, and the only thing that decides the winner is the parity of `t`: Alice takes moves 1, 3, 5, ..., so she makes the last move exactly when `t` is odd. If `t` is even (including zero) Bob makes the last move and Alice is the one who cannot move.

## Approach

The reference implementations express the same parity in two ways. The C solution computes `turns = min(x, y / 4)` and tests `turns % 2`. Ruby, Swift and Kotlin instead cancel `k = min(x / 2, y / 8)` full pairs of moves - `k = t // 2` - leaving at most one move, and check whether it is still playable: `x - 2k > 0` and `y - 8k >= 4`. That residual test is exactly "`t` is odd".

```text
k = min(x / 2, y / 8)   // pairs of moves
x = x - 2 * k
y = y - 8 * k
if x > 0 and y >= 4:
    return "Alice"     // one move remains, Alice takes it
return "Bob"
```

Each move removes one 75 and four 10s, so after `t` moves one of the denominations is exhausted and no further move exists - the length of the game is fixed, not chosen. Cancelling pairs removes `2k` moves, and the residual `(x', y')` admits one more move iff `x' > 0 and y' >= 4`; since `k = t // 2`, that condition holds iff `t` is odd. The parity argument then gives the winner.

## Complexity

- **Time:** `O(1)`.
- **Space:** `O(1)`.

## Edge cases

- `t = 0` (`x = 0` or `y < 4`): Alice cannot move, Bob wins.
- `x = 1, y = 4`: exactly one move, Alice wins.
- `x = 2, y = 8`: two moves, Bob wins.
- `x = 2, y = 7`: `t = min(2, 1) = 1`, Alice wins (the example).
- Large `x` with small `y`: the 10-coins are the bottleneck, `t = y // 4`.
