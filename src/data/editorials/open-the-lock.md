Four wheels with digits 0-9 start at `0000`; one turn moves one wheel by one slot, wrapping, and any state listed in `deadends` freezes the lock. Return the minimum turns to display `target`, or -1. The state space is only `10^4`, so the naive trap is a DFS that misses the minimum or walks through deadends - and forgetting that `0000` itself may be a deadend or the target.

## Approach

- If `target` is `0000`, return 0.
- Put every deadend into a `seen` set; if `0000` is in it, return -1.
- BFS from `0000`, also marked seen, one level at a time; each level is one more turn.
- For a state, generate 8 successors: for each of the four wheels, rotate it +1 and -1 modulo 10.
- If a successor is the target, return the current level.
- Otherwise enqueue it only if unseen, marking it immediately.
- If the queue empties, return -1.

```text
if target == "0000": return 0
seen = set(deadends)
if "0000" in seen: return -1
q = queue(["0000"]); seen.add("0000"); turns = 0
while q is not empty:
    turns += 1
    for each state p in the current level:
        for wheel w in 0 .. 3, delta in {-1, +1}:
            t = p with wheel w rotated by delta (mod 10)
            if t == target: return turns
            if t not in seen:
                seen.add(t)
                q.push(t)
return -1
```

The state graph is unweighted, with edges between states one turn apart and deadends removed. BFS visits states in nondecreasing distance from `0000`, so the first level containing the target is its shortest distance; marking on enqueue ensures each state enters the queue once. Deadends are never enqueued, so no path passes through one, and an exhausted queue means the target is unreachable. The two upfront cases handle the degenerate start.

## Complexity

- **Time:** `O(10^4)` - at most 10000 states, each with 8 successors.
- **Space:** `O(10^4)` for the visited set and queue.

## Edge cases

- `target == "0000"` -> 0.
- `"0000"` in `deadends` -> -1.
- Target one turn away, e.g. `0009` -> 1 by rotating the last wheel backwards.
- Wrap-around: `9 -> 0` and `0 -> 9`.
- A ring of deadends can make the target unreachable -> -1.
- Deadends that are never reached do not affect the answer.
