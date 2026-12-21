`n` friends sit in a circle, friend 1 starts with the ball, and pass `p` travels `p * k` steps clockwise; the game ends when the ball reaches a friend for the second time, and the losers are those never reached. With `n ≤ 50`, direct simulation is intended - the traps are in the details, not the scale: the growing step size, the 1-based friend numbering, and stopping on the first repeat rather than when everyone has been visited.

## Approach

- Keep `visited` over friends `0..n-1` (internally 0-indexed).
- Start at `i = 0` with `step = 1`.
- While `visited[i]` is false: mark `i`, then `i = (i + step * k) % n` and increment `step`.
- Return `j + 1` for every unvisited `j`.

```text
visited = [false] * n
i = 0
step = 1
while not visited[i]:
    visited[i] = true
    i = (i + step * k) % n
    step = step + 1
return [j + 1 for j in 0 .. n - 1 if not visited[j]]
```

Invariant: at the top of each iteration, `i` is the friend about to receive the ball and `visited` holds exactly the friends who received it earlier. The move is deterministic - pass number `step` covers `step * k` steps modulo `n` - so the simulation reproduces the game exactly. The loop exits precisely when the ball reaches an already-visited friend, which is the rule for ending the game. Every friend who ever receives the ball is marked, so the unmarked friends are exactly the losers. The loop terminates because each iteration marks a new friend, so there are at most `n` iterations.

## Complexity

- **Time:** `O(n)` - at most `n` passes, each `O(1)`, plus `O(n)` to collect losers.
- **Space:** `O(n)` for the visited array.

## Edge cases

- `n = 1, k = 1`: friend 1 immediately receives the ball again; returns `[]`.
- `k = n`: every pass is a multiple of `n`, so the ball returns to friend 1 at once - all other friends lose.
- `n = 5, k = 2`: `[4, 5]`.
- `k = 1`: pass lengths are `1, 2, 3, ...`; still at most `n` steps.
- Output is 1-indexed and ascending; the internal array is 0-indexed, so the `+1` is required.
- `step * k ≤ 50 * 50`, so no overflow anywhere.
