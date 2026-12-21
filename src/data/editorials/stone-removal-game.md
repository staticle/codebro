Alice and Bob take turns; Alice removes exactly 10 stones, and every later turn removes exactly one fewer stone than the previous turn (9, 8, 7, ...). Whoever cannot remove the required amount loses. With `n <= 50` one might reach for a minimax search, but there is nothing to search: at every turn the number of stones to remove is fixed by the turn count, so the whole game is one deterministic sequence.

## Approach

Simulate the sequence: `x = 10` is the current requirement, and while at least `x` stones remain a move is made. Count the moves `k`. Alice makes moves 1, 3, 5, ..., so Alice wins iff the last move made was hers, i.e. `k` is odd - if `k` is even, it is Alice who faces the impossible next move.

```text
x = 10
k = 0
while n >= x:
    n -= x
    x -= 1
    k += 1
return k % 2 == 1
```

The requirement after `k` moves is `10 - k`, independent of any choice, so after `k` moves the remaining stones are `n - (10 + 9 + ... + (11 - k))` and the game ends exactly at the largest `k` with that sum at most `n`. Players alternate with Alice first, so the player to move after `k` moves is Alice when `k` is even and Bob when `k` is odd. That player loses, hence Alice wins exactly for odd `k`. The loop computes this largest `k` directly.

## Complexity

- **Time:** `O(1)` - at most a handful of iterations for `n <= 50` (the required amounts fall below 3 before the pile can run out the loop).
- **Space:** `O(1)`.

## Edge cases

- `n < 10`: Alice cannot move, `k = 0`, false.
- `n = 10`: one move, Alice wins.
- `n = 19 = 10 + 9`: two moves, Bob makes the last one, Alice loses.
- `n = 12`: Alice takes 10, Bob cannot take 9, Alice wins.
- Any `n` between two consecutive thresholds behaves like the lower one.
