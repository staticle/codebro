You start at index 0 and want the last index. From index `i` you may move to `i-1`, `i+1`, or any index holding the same value as `arr[i]`. Every move costs one, so this is shortest path in an unweighted graph, and BFS is the right tool. The trap is the equal-value edges: expanding a value's whole index list every time one of its indices is popped makes the search quadratic on arrays with many duplicates ($n$ up to $5 \cdot 10^4$).

## The key observation

Once a value has been expanded, it never needs to be expanded again. The first index of value `v` reached by BFS is at distance `d`, so every other index with value `v` is reachable in `d + 1` - no later expansion can do better. The group can be discarded after its first use.

## Approach

Build a map from value to the list of its indices. Run a level-order BFS from index 0 with a visited set. For each popped index, try `i-1` and `i+1` (bounds-checked), and all indices in the group of `arr[i]`; remove that group from the map immediately. Increment the step counter after each level, and return it when the last index is popped.

```text
groups = map value -> list of indices
queue = [0]
visited = {0}
steps = 0
while queue not empty:
    for each i in current level:
        if i == n-1: return steps
        neighbors = [i-1, i+1] plus groups.pop(arr[i], [])
        for j in neighbors:
            if 0 <= j < n and j not in visited:
                visited.add(j)
                queue.push(j)
    steps += 1
```

BFS on an unweighted graph visits vertices in nondecreasing distance order, so the first time the last index is dequeued, `steps` is the minimum number of moves. The visited set prevents re-enqueuing, and popping a value's group is safe by the observation above: all its indices are enqueued together at the first opportunity, and any later expansion would only reach already-visited vertices. Hence every index is enqueued at most once and the level count is exact.

## Complexity

- **Time:** $O(n)$ - each index enters the queue once and each value group is scanned once, so all adjacency work totals $O(n)$.
- **Space:** $O(n)$ for the map, queue and visited set.

## Edge cases

- `n = 1`: the start is the target, return 0.
- All values equal: one teleport reaches the end, answer 1.
- First and last value equal: answer 1.
- Negative values: the map handles them like any other key.
- Long runs of duplicates: the group is popped once, keeping the search linear.
