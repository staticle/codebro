Ants walk on a plank of length `n` at one unit per second; when two ants meet they reverse, and on reaching an end they fall off. Given the starting positions of the left- and right-movers, return the moment the last ant falls. Simulating the collisions is the trap - positions are continuous and ants keep colliding - but the collisions turn out to be irrelevant.

## The key observation

Ants are interchangeable. When two ants collide and reverse, that is indistinguishable from both walking straight through each other with their labels swapped. So the set of occupied positions over time, and the multiset of fall moments, is exactly what it would be with no collisions at all. Each ghost ant then falls after `x` seconds if heading left from `x`, or `n - x` if heading right.

## Approach

- Start `ans = 0`.
- For every position `x` in `left`, set `ans = max(ans, x)` - the rightmost left-mover has the longest walk to the left end.
- For every position `x` in `right`, set `ans = max(ans, n - x)` - the leftmost right-mover has the longest walk to the right end.
- Return `ans`.

```text
ans = 0
for x in left:  ans = max(ans, x)
for x in right: ans = max(ans, n - x)
return ans
```

The label-swap argument shows the bouncing system and the pass-through system have identical unlabeled trajectories: at a collision, two trajectories crossing equal two trajectories bouncing with labels exchanged. Fall moments are therefore the same multiset, so the last fall happens at the maximum over ants of their distance to the end they face. That maximum is exactly `max(max(left), max(n - x for x in right))`, and it is attained by the ant that achieves it, so it is both an upper bound and the answer.

## Complexity

- **Time:** `O(a)` for `a` ants - one pass over the two arrays.
- **Space:** `O(1)`.

## Edge cases

- All ants move one way: the answer is the farthest ant's distance to that end.
- An ant at `0` moving left, or at `n` moving right, falls at time `0`; `ans` starts at `0`, so it is never negative.
- One of `left` or `right` empty: the maximum over the other still gives the answer, since there is at least one ant overall.
- Ants at both ends walking inward: they collide, but the last fall time is still the maximum endpoint distance.
- `n = 1`: an ant at `0` heading right takes `1`, one at `1` heading left takes `1`.
