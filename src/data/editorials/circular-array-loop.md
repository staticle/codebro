Every index has exactly one outgoing step, so the array is a functional graph; we need a directed cycle of length greater than one whose nodes all move in the same direction. A per-start walk with a visited set is the naive approach: `O(n)` per start, `O(n^2)` overall, and it allocates a set each time. The constraints (`n <= 5000`) would tolerate that, but the follow-up asks for `O(n)` time and `O(1)` space. Floyd's tortoise-and-hare finds cycles with constant space, and marking failed paths as dead makes the total work linear.

## Approach

- Define `next(i) = (i + nums[i] % n + n) % n`. Reducing the step modulo `n` first avoids overflow and makes negative steps easy; the extra `+ n` normalizes them.
- For each start `i` whose value is not zero:
- Set `slow = i` and `fast = next(i)`, then advance while the direction stays consistent: `nums[slow] * nums[fast] > 0` and `nums[slow] * nums[next(fast)] > 0`. The sign products are the same-direction check.
- On `slow == fast` a cycle exists; it counts only if `slow != next(slow)` (length greater than one), otherwise break.
- Afterwards mark the same-direction path from `i` as dead: walk `j`, setting `nums[j] = 0` while `nums[j] * nums[next(j)] > 0`.
- Return `false` if no start succeeds.

Marking is safe because a node on a failed same-direction path follows the same unique edges to the same non-cycle (or self-loop), so no valid cycle can contain it. Zeroed nodes are skipped by later starts, and each node is zeroed at most once, so the total work stays `O(n)`.

```text
for i in 0..n-1:
    if nums[i] == 0: continue
    slow, fast = i, next(i)
    while sign-consistent(slow, fast, next(fast)):
        if slow == fast:
            if slow != next(slow): return true
            break
        slow, fast = next(slow), next(next(fast))
    mark dead: j = i
    while nums[j] * nums[next(j)] > 0:
        nums[j] = 0
        j = next(j)
return false
```

A meeting under Floyd's algorithm means the reachable functional graph has a cycle; the extra `next(slow)` check excludes self-loops, and the sign products enforce a uniform direction along everything walked. If a valid cycle exists, starting at any of its nodes keeps the signs consistent and the meeting is a non-self cycle, so the answer is `true`. If none exists, every search ends at a self-loop, a sign change, or a dead node, and the paths marked dead cannot hide a real cycle - hence `false`.

## Complexity

- **Time:** `O(n)` - each index is walked and zeroed at most once.
- **Space:** `O(1)` extra; the input array is used as the visited marker.

## Edge cases

- `[1]` or `[-1]`: the step returns to the same index, a length-1 cycle, so `false`.
- A step that is a multiple of `n`: `next(i) == i`, again a self-loop, so `false`.
- Mixed signs on a path: the product check stops the walk, so `false`.
- `[2, -1, 1, 2, 2]`: `true` via `0 -> 2 -> 3 -> 0`.
- Large `|nums[i]|` relative to `n`: the modulo reduction handles it.
- Since the array is mutated, a caller that needs the original must pass a copy.
