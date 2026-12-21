Starting from a string of `?`s the length of `target`, stamp copies of `stamp` over it and try to produce `target`, in at most `10 * target.length` turns. Return the starting index of each stamp, or `[]` if impossible. With lengths up to 1000, trying stamp positions forward branches wildly: a stamp can be partially overwritten later, so a locally matching placement may be wrong, and backtracking is exponential.

## The key observation

Reverse the process. The last stamp placed is still fully visible in `target`, so every one of its `m` positions must match. Once found, those positions can be erased to `?`: earlier stamps only need to agree with `target` on positions not yet erased. Repeating this gives a witness in reverse order, which we flip at the end. To avoid rescanning windows after each erasure, track for each start how many positions are unmatched and which starts are blocked on each target position.

## Approach

For every start `i` in `0..n-m`:

- Initialize `indeg[i] = m` - target positions in the window still needing a stamp.
- For each offset `j`, if `target[i+j] == stamp[j]`, decrement `indeg[i]` (this position is already satisfied). Otherwise, the start cannot be stamped until position `i+j` is covered, so add `i` to a list `g[i+j]`.
- If `indeg[i]` reaches zero, enqueue `i`.

Then process the queue: append each start to the answer, and for each offset `j` not yet visited, mark target position `i+j` visited and decrement every start blocked on it, enqueueing those that reach zero.

```text
indeg[i] = m for each start i
g[pos] = [] for each target position
q = empty
for i in starts:
    for j in 0..m-1:
        if target[i+j] == stamp[j]: indeg[i] -= 1
        else: g[i+j].push(i)
    if indeg[i] == 0: q.push(i)

ans = []; vis = [false] * n
while q not empty:
    i = q.pop(); ans.push(i)
    for j in 0..m-1:
        pos = i + j
        if not vis[pos]:
            vis[pos] = true
            for k in g[pos]:
                if --indeg[k] == 0: q.push(k)
return reverse(ans) if all vis else []
```

## Correctness

A start enters the queue exactly when every target position in its window is either covered or matches the stamp character, so stamping there in reverse is legal. Each target position is covered once and permanently; blocked starts are released only when their mismatching positions are covered by a stamp that comes later in reverse, hence earlier in forward order. If every position ends covered, reversing the queue order gives a forward sequence in which each stamp's characters survive wherever no later stamp overwrote them, so the final string is `target`. If some position is never covered, no stamp sequence can produce it: the last stamp covering it would have matched it and been processed.

## Complexity

- **Time:** `O(n * m)` - building the graph touches each window offset once, and each edge is relaxed once.
- **Space:** `O(n * m)` - the edge lists can hold that many entries, plus `O(n)` arrays.

## Edge cases

- `stamp == target`: `[0]`.
- A target character absent from `stamp`: that position can never be covered, answer `[]`.
- Repeated characters: several starts may be valid at once; any queue order is acceptable.
- Single-character stamp: every target position must equal it, otherwise `[]`.
- The answer is reversed at the end; forgetting that produces a sequence that stamps in the wrong direction.
- The `10 * n` turn budget holds because each start is processed at most once.
