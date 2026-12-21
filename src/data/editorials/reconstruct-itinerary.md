Tickets are directed edges of a flight graph, all of them must be used exactly once, the route starts at `"JFK"`, and among all valid itineraries we want the lexicographically smallest airport sequence. The naive trap is plain greed: always fly to the smallest next airport. That can walk into a dead end and strand unused tickets, because a lexicographically small edge taken early may be a detour that should have been postponed.

## Approach

Use Hierholzer's algorithm for an Eulerian trail with a min-first adjacency structure. Build a map from airport to its destinations, inserting tickets sorted in descending order so that popping the end of a list yields the smallest destination. Then DFS from `"JFK"`: while the current airport has unused outgoing tickets, pop the smallest and recurse. Append the airport to the answer only after all its outgoing edges are consumed, and reverse the answer at the end.

The post-order append is the key. A vertex is recorded only when it can no longer be left - a dead end of the remaining graph. Reversing puts those dead ends at the end of the route, which is exactly where a premature greedy detour belongs.

```text
g = map from airport to list of destinations
for (from, to) in tickets sorted descending by (from, to):
    g[from].push(to)

route = []
dfs("JFK")
return reverse(route)

dfs(airport):
    while g[airport] is not empty:
        next = g[airport].pop()   // smallest destination
        dfs(next)
    route.push(airport)
```

Every edge is popped and traversed exactly once, so the sequence uses all tickets once. Post-order of an edge-following DFS is an Eulerian trail read backwards: in the reversed order each consecutive pair corresponds to an edge that was actually traversed, and all edges appear. For lexicographic minimality, always taking the smallest available edge is locally optimal, and the post-order reversal is precisely what repairs the only failure mode - being forced to take a small edge into a dead end before the main path is finished. The forced detour is moved to its latest possible position, which yields the smallest sequence. A valid itinerary is guaranteed to exist, and `"JFK"` is the only possible start.

## Complexity

- **Time:** `O(E log E)` - sorting the `E` tickets dominates; the DFS is `O(E)`.
- **Space:** `O(E)` - adjacency lists plus the route.

## Edge cases

- One ticket: the route is `["JFK", X]`.
- A closed cycle back to `"JFK"`: the route still starts and ends at `"JFK"`.
- Duplicate tickets: they are a multiset of edges, not a set, so each copy is used.
- Airports with no outgoing edges: appended when reached.
- Airports other than `"JFK"` may have no incoming edges in a branch; the post-order handles them naturally.
