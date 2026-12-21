Starting at `start`, you may jump from index `i` to `i + arr[i]` or `i - arr[i]`, but never outside the array; decide whether some index with value `0` is reachable. With up to 50,000 indices, the trap is a plain recursive DFS that follows jumps without recording visits: the index graph contains cycles (for example `1` jumps to `2` and back), so such a search can loop forever or revisit the same states exponentially often.

## Approach

- Push `start` into a queue.
- Pop index `i`. If `arr[i] == 0`, return true.
- Save `x = arr[i]`, mark `arr[i] = -1`, and push `i + x` and `i - x` when each is in bounds and `arr[j] >= 0`.
- If the queue empties, return false.

Marking the array itself as visited is safe because every input value is non-negative (`0 <= arr[i] < n`), so `-1` cannot collide with a real value. The C++ and Python references do exactly this.

```text
q = queue([start])
while q not empty:
    i = q.pop()
    if arr[i] == 0: return true
    x = arr[i]
    arr[i] = -1
    for j in (i + x, i - x):
        if 0 <= j < len(arr) and arr[j] >= 0:
            q.push(j)
return false
```

BFS explores exactly the indices reachable from `start` - any reachable index is enqueued when reached, and no index is enqueued after it has been popped and marked, so cycles cannot keep re-adding nodes. A zero is reachable iff it appears among those indices, and the first zero popped returns true. When the queue empties, every reachable index has been examined and none was zero, so false is exact. An index can sit in the queue more than once before its first pop, but each pop does constant work and the marking guarantees the search terminates.

## Complexity

- **Time:** `O(n)` - each index is enqueued once and its two jumps inspected once.
- **Space:** `O(n)` for the queue in the worst case; the input is reused as the visited set.

## Edge cases

- `start` itself holds `0`: true immediately.
- A single-element array `[0]`: true.
- Jumps that leave the array: filtered by the bounds check.
- A cycle with no zero, such as `[1,1]`: marked nodes stop the loop and it returns false.
- Duplicate values: an index is identified by position, not value, so nothing is confused.
- `arr[i]` larger than the array: both jumps are discarded and the search finishes.
