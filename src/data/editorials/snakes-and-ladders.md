The board is an `n x n` matrix whose cells are labelled `1..n^2` boustrophedon-style from the bottom-left, and a token starts at square `1`. Each die roll moves it at most six squares forward, and if the landing square holds a snake or ladder the token is teleported to its destination - exactly once, never chaining. Return the fewest rolls needed to land on `n^2`, or `-1` if impossible. The tempting shortcuts all fail: greedy "always take the ladder" is not optimal, and depth-first search can loop forever because a snake can send the token backwards. Since every roll costs the same, this is a shortest-path problem in disguise.

## The key observation

Only the square the token occupies matters; the history is irrelevant. The squares `1..n^2` are therefore the states of an unweighted graph with at most six outgoing edges each. The one subtlety is translating a label into matrix coordinates: label `y` is row `(y-1) // n` counted from the bottom and column `(y-1) % n`, with the column mirrored on odd bottom-up rows; the matrix row is `n - 1 -` that row.

## Approach

Run a BFS from square `1` with a visited set, expanding one die-roll level at a time. For each reachable square `x`, try every destination `y` in `[x+1, min(x+6, n^2)]`, map `y` to matrix coordinates, and replace it with `board[row][col]` when that cell is not `-1`. The resulting square `z` is enqueued only if unseen. The level count when `n^2` is dequeued is the answer; draining the queue without reaching it means `-1`.

```text
q = [1], seen = {1}, rolls = 0
while q not empty:
    for each x in the current level of q:
        if x == n^2: return rolls
        for y in x+1 .. min(x+6, n^2):
            row_from_bottom, col = (y-1) // n, (y-1) % n
            if row_from_bottom is odd: col = n - 1 - col
            row = n - 1 - row_from_bottom
            z = y if board[row][col] == -1 else board[row][col]
            if z not in seen: add z to seen and to the next level
    rolls += 1
return -1
```

BFS on an unweighted graph assigns every state its minimum number of rolls: all states at level `d` are reached in exactly `d` rolls and no state is reached earlier than its first discovery. Applying the teleport when the destination is computed - and only once - matches the rules precisely, and marking visited at enqueue time is safe because reaching a square later can never be better.

## Complexity

- **Time:** `O(n^2)` - there are `n^2` states and at most six transitions from each.
- **Space:** `O(n^2)` - the visited set and the BFS queue hold at most one entry per square.

## Edge cases

- A ladder leading straight to `n^2`: one roll.
- Unreachable target: the queue empties and the answer is `-1`.
- `n = 2`: the column mirroring flips on the single odd row, so the mapping must be right.
- A snake whose destination holds a ladder: the second teleport is not followed.
- The token passes over snakes and ladders without triggering them - only the landing square counts.
