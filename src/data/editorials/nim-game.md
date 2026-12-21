There is one heap of `n` stones. On each turn the player to move takes 1, 2 or 3 stones, and whoever takes the last stone wins. You move first. The question is whether you can force a win against perfect play. The heap can have up to `2^31 - 1` stones, so simulating the game or memoizing every position is hopeless; the trap is to assume that taking the maximum three stones is always best, when the winning strategy is actually about leaving a specific residue behind.

## The key observation

Positions with a multiple of four stones are losing for the player to move. From `n = 4`, any move leaves 1, 2 or 3 stones, and the opponent takes the rest and wins. More generally, if `n % 4 == 0`, whatever `k` (1 to 3) you take, the opponent takes `4 - k`, returning the heap to the next lower multiple of four; eventually they take the last stone. Conversely, if `n % 4 != 0`, take `n % 4` stones, leaving a multiple of four for the opponent - the same losing position, now with them to move.

## Approach

The reference solution is exactly this characterization: return `n % 4 != 0`.

```text
return n % 4 != 0
```

The induction invariant is: a position is winning for the player to move if and only if its size is not a multiple of 4. The base case `n = 0` (no stones, no move, the player to move has lost) satisfies it. Assume it for all smaller sizes. If `n % 4 == 0`, every legal move lands in `1..3 mod 4`, which by induction are winning for the opponent, so all moves lose. If `n % 4 = r != 0`, taking `r` stones reaches a multiple of 4, a losing position for the opponent, so a winning move exists. Since you move first, you win exactly when `n` is not a multiple of 4.

## Complexity

- **Time:** `O(1)` - a single modulo operation.
- **Space:** `O(1)`.

## Edge cases

- `n = 1, 2, 3`: you take the whole heap and win.
- `n = 4`: every move hands the opponent a win - the smallest losing position.
- `n` near `2^31 - 1`: only the remainder matters, so there is no overflow concern.
- `n = 0` is outside the constraints but would be a loss (no move).
