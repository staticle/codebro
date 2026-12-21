Friendships form an undirected graph on at most 100 people. Videos at level `k` are those watched by people whose shortest-path distance from `id` is exactly `k`, and the answer is ordered by increasing watch frequency, then alphabetically. The naive trap is a DFS that follows exactly `level` edges: it collects endpoints of walks, so it can revisit people, count someone at a shorter distance, or count the same person repeatedly through different paths.

## Approach

- BFS from `id` with a `visited` set, expanding exactly `level` rounds. In each round, process only the nodes currently in the queue (snapshot its size) and enqueue unvisited neighbors.
- After `level` rounds, the queue holds exactly the people at distance `level`.
- Count each watched video across those people in a frequency map.
- Sort the video names by `(frequency, name)` and return them.

```text
q = queue([id]); visited = {id}
repeat level times:
    for each of the current q.size nodes:
        i = q.pop()
        for j in friends[i]:
            if j not in visited:
                visited.add(j); q.push(j)
count = map from video to frequency
for i in q:
    for v in watchedVideos[i]:
        count[v] += 1
return keys of count sorted by (count[v], v)
```

BFS discovers nodes in non-decreasing shortest-distance order, and the visited set guarantees each person is enqueued exactly once - at the first, shortest discovery. Therefore after `k` full rounds the queue contains precisely the distance-`k` people, no one closer and no one repeated. Counting their videos gives the required frequencies, and the sort key implements the required ordering, with alphabetical comparison resolving ties.

## Complexity

- **Time:** `O(n + e + V log V)` where `e` is the number of friendship edges and `V` the distinct videos - BFS is linear, counting is linear, and sorting dominates.
- **Space:** `O(n + V)` for the visited set, queue and frequency map.

## Edge cases

- `level = 1`: only direct friends contribute.
- Nobody at that level: the queue is empty and the answer is `[]`.
- The same video watched by several people: frequencies accumulate.
- Equal frequencies: alphabetical order breaks the tie.
- Your own videos: `id` is excluded because the queue contains distance-`level` people only.
- Cycles in the friendship graph: `visited` prevents double counting.
- `level` beyond the graph's eccentricity: the queue empties and the answer is `[]`.
