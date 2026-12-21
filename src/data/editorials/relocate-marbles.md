Marbles sit at positions `nums`, and each move transports every marble at `moveFrom[i]` to `moveTo[i]`. The counts per position are irrelevant: a position is either occupied or not, and moving one marble or all of them has the same effect on occupancy. Simulating individual marbles costs $O(\text{marbles} \times \text{moves})$, while the reference tracks only the set of occupied positions.

## Approach

Initialize a set with `nums`. For each move `(f, t)`, remove `f` and add `t`. Return the sorted set. The statement guarantees a marble is at `f` when the move happens, so the removal never fails; when `f == t`, the removal and the addition cancel.

```text
pos = set(nums)
for i in 0..len(moveFrom)-1:
    pos.remove(moveFrom[i])
    pos.add(moveTo[i])
return sorted(pos)
```

Invariant: `pos` is exactly the set of occupied positions after the processed moves. It holds initially. A move takes all marbles from `f` to `t`: `f` becomes empty (unless it equals `t`) and `t` becomes occupied, while no other position changes. Removing and adding implements exactly that, independent of how many marbles are involved - one marble or a thousand, all leave `f` and appear at `t`. Marble identity and multiplicity never matter, only occupancy. After the last move, sorting the set gives the requested list with each occupied position appearing once.

## Complexity

- **Time:** $O(n + m + p \log p)$ - set operations for the moves, then sorting $p$ distinct positions ($p \le n + m$).
- **Space:** $O(p)$ for the position set.

## Edge cases

- Duplicate positions in `nums`: one set entry.
- Several moves into the same target: still one entry.
- `f == t`: the position stays occupied.
- Moving onto an occupied position: marbles merge, so the target's entry is unchanged.
- One occupied position at the end: returns a one-element list.
- Positions up to $10^9$: they fit in signed 32-bit integers.
