Starting from `start`, each operation replaces `x` with `x + nums[i]`, `x - nums[i]`, or `x ^ nums[i]`, and operations may only be applied while `0 <= x <= 1000`. The values `nums[i]` and `goal` can be huge, but `x` is confined to 1001 possible values, which is the whole point: the reachable state space is tiny. The trap is searching operation sequences instead of states - cycles such as adding then subtracting the same number make such a search infinite - and forgetting that the final operation may legitimately leave the range, so `goal` need not lie in `[0, 1000]`.

## The key observation

Every in-range value is a node, and each operation is a unit-weight edge, so the minimum number of operations is a shortest path: breadth-first search from `start` over at most 1001 states. A visited array is what makes cycles harmless, and the goal is checked on the computed value before the range test, because out-of-range values are valid only as the final result.

## Approach

- Mark `vis` of size 1001 and queue `(start, 0)`.
- Pop `(x, step)`; for every `num` and every operation, compute `nx`.
- If `nx == goal`, return `step + 1` immediately.
- If `0 <= nx <= 1000` and `nx` is unvisited, mark and enqueue `(nx, step + 1)`.
- If the queue empties, return `-1`.

```text
vis = [false] * 1001
vis[start] = true
q = [(start, 0)]
while q not empty:
    x, step = q.pop_front()
    for num in nums:
        for nx in [x + num, x - num, x ^ num]:
            if nx == goal: return step + 1
            if 0 <= nx <= 1000 and not vis[nx]:
                vis[nx] = true
                q.push_back((nx, step + 1))
return -1
```

BFS expands states in non-decreasing `step` order, so every state at distance less than `d` is expanded before a state at distance `d` - the first time `goal` is computed it is therefore at minimal distance. Every reachable in-range state is enqueued exactly once thanks to `vis`, so the search is finite and complete; values outside the range are never expanded, matching the rule that no operation follows them, but they are still accepted when they equal `goal`. Exhausting the queue means no sequence reaches the goal, hence `-1`.

## Complexity

- **Time:** `O(1000 * n)` - each of at most 1001 states tries `n` numbers and 3 operations.
- **Space:** `O(1000)` for the visited array and queue.

## Edge cases

- `goal` outside `[0, 1000]`: reachable only as the last operation, and the check before the range test handles it.
- `nums` containing 0: every operation is a self-loop, which `vis` prevents from looping.
- Large or negative `nums[i]`: intermediate values leave the range and are dropped, as required.
- XOR can produce a value far outside the range in one step.
- Unreachable goal: the queue empties and `-1` is returned.
- `start` itself is never returned, since `start != goal` is guaranteed.
