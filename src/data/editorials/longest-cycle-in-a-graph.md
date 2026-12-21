In a graph where each node has at most one outgoing edge, find the length of the longest cycle, or `-1` if there is none. The naive trap is a DFS from every node - `O(n^2)` - or a recursive DFS that blows the stack at `n = 10^5`. A subtler trap is to mistake the length of the walk for the length of the cycle: a path can lead into a cycle, and only the closed part counts.

## The key observation

Every walk is a single ray: follow `edges` and you either fall off (`-1`) or eventually repeat a node. A repeated node that lies on the current walk closes exactly one cycle - the tail of the walk from its first appearance. A repeated node from an earlier walk closes nothing new: its forward path was fully traversed then, so any cycle through it was already counted. So one global visited array suffices, and each node is walked once.

## Approach

- `vis = false[n]`, `ans = -1`.
- For each unvisited `i`: walk `j = i`, recording the path in a list while `j != -1` and `vis[j]` is false, marking each node visited and appending it, then moving to `edges[j]`.
- If `j == -1`, the walk ended in a sink - no cycle.
- Otherwise find the index `k` of `j` inside the path; if it exists, the cycle is `path[k:]` with length `len(path) - k`; update `ans`.
- If `j` is not in the path, skip - that cycle was found earlier.

```text
vis = [false]*n; ans = -1
for i in 0..n-1:
    if vis[i]: continue
    j = i; path = []
    while j != -1 and not vis[j]:
        vis[j] = true
        path.push(j)
        j = edges[j]
    if j == -1: continue
    k = index of j in path  (if any)
    if k exists:
        ans = max(ans, len(path) - k)
return ans
```

The invariant is that after processing a start, every node touched is visited and its forward-reachable set has been explored, so no cycle is missed and none is counted twice. When the walk stops at a visited `j`, the segment from `j`'s first occurrence to the end is precisely a cycle: each node points to the next and the last points back to `j`. Nodes before `k` are a tail, not part of the cycle - which is why the length is `len(path) - k`, not `len(path)`.

## Complexity

- **Time:** `O(n)` - each node enters a path once; the index search only scans the current path, and paths are disjoint.
- **Space:** `O(n)` for `vis` plus the current path.

## Edge cases

- No cycle (`[2,-1,3,1]`): every walk hits `-1`, answer `-1`.
- Two disjoint cycles: the maximum is kept.
- A long tail feeding a small cycle: only the cycle length counts.
- Self-loops cannot appear (`edges[i] != i`), so the shortest possible cycle has length 2.
- A cycle already visited from an earlier start: `j` is not in the current path, so nothing is recounted.
