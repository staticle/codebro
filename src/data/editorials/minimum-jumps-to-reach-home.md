A bug starts at position 0 and must reach `x` on the number line, jumping exactly `+a` forward or `-b` backward. It may not land on a forbidden position, may not go negative, and may not jump backward twice in a row; overshooting `x` is allowed. Return the minimum number of jumps or `-1`. Coordinates are at most 2000, but the state is not just a position - the trap is a plain BFS over positions, which happily allows two backward jumps in a row and returns a path that is not legal, or a search that never bounds the line and wanders forever.

## The key observation

Whether a backward jump is legal depends on the previous jump, so the state is `(position, canJumpBack)`: whether the last jump was forward. That gives at most two states per position, and BFS over this graph yields the minimum number of jumps.

## Approach

Queue `(position, k)` where `k = 1` means "the last jump was forward, so backward is allowed" and `k = 0` means "the last jump was backward". Start from `(0, 1)`, mark states visited when enqueued, and process level by level:

- Always offer `(i + a, 1)` if it is in bounds and not forbidden.
- If `k == 1`, also offer `(i - b, 0)` under the same checks.
- When popping `i == x`, return the current level.

The reference caps positions at 6000. A useful position never exceeds `max(x, max(forbidden)) + a + b`: past that point the bug is beyond every target and obstacle, and coming back requires backward jumps that must alternate with forward ones, so the states reached on the way down are already covered from lower positions. With all coordinates at most 2000, the cap 6000 is above that bound and never prunes a shortest path.

```text
s = set(forbidden)
q = [(0, 1)]
vis = {(0, 1)}
ans = 0
while q:
    for each state in the current level:
        (i, k) = pop
        if i == x: return ans
        nxt = [(i + a, 1)]
        if k == 1: nxt.append((i - b, 0))
        for (j, nk) in nxt:
            if 0 <= j < 6000 and j not in s and (j, nk) not in vis:
                push (j, nk); vis.add((j, nk))
    ans += 1
return -1
```

BFS expands states in non-decreasing jump count, so the first time `x` is popped the count is minimal. The transitions are exactly the rules: forward is always legal (subject to bounds and forbidden cells), backward only when the previous jump was forward, and marking visited at enqueue guarantees each state is expanded once. The state space is finite, so exhausting the queue and returning `-1` means no legal path exists.

## Complexity

- **Time:** `O(W)` - at most `2 * 6000` states, each with at most two transitions.
- **Space:** `O(W)` for the visited set and the queue.

## Edge cases

- `x = 0`: the start state pops immediately, `0` jumps.
- `a == b`: still fine; the alternation rule is what limits the descent.
- A forbidden position blocks a jump even when it lies beyond `x`.
- Overshoot then one backward jump is often optimal (`0 -> 16 -> 7` in the third example).
- Never reachable, e.g. behind a wall of forbidden positions: return `-1`.
- `a > b` can make the bug climb forever, which the position cap and the backward-alternation state prevent from looping.
