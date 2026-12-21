We need every shortest word chain from `beginWord` to `endWord`, where consecutive words differ in exactly one letter and all intermediate words come from `wordList`. The trap is storing complete paths in the BFS queue or DFS-ing over all chains: the graph can have exponentially many non-shortest paths, and a BFS that records only one parent per word silently loses alternative shortest chains. The key is to record all shortest-path predecessors, then reconstruct.

## Approach

Two phases.

Phase 1 - level BFS. Put the dictionary in a set `words` (discarding `beginWord`), and keep `dist[word]` plus `prev[word]`, a set of predecessors. Expand level by level; `step` is the distance of the words being expanded plus one. For each popped word `p`, generate every one-letter mutation `t` (26 letters at each position):

- If `dist[t] == step`, `t` was already discovered on this same level from another parent: add `p` to `prev[t]` but do not enqueue it again.
- If `t` is still in `words`, it is newly discovered: add `p` to `prev[t]`, remove `t` from `words`, enqueue it, set `dist[t] = step`, and note whether it is `endWord`.

The loop stops after the level in which `endWord` is found (`while q and not found`). The size-bounded inner loop still finishes that level, which is necessary because other words on the same level may also be parents of `endWord`.

Phase 2 - DFS from `endWord` through `prev` back to `beginWord`, outputting the reversed path at the base case.

```text
if endWord not in words: return []
dist = {beginWord: 0}; prev = {}; q = [beginWord]; step = 0; found = false
while q and not found:
    step += 1
    repeat len(q) times:
        p = pop q
        for each one-letter mutation t of p:
            if dist[t] == step: prev[t].add(p)
            if t not in words: continue
            prev[t].add(p); remove t from words; push t
            dist[t] = step
            if t == endWord: found = true
if not found: return []
path = [endWord]; dfs(path, endWord)

dfs(path, cur):
    if cur == beginWord: output reverse(path); return
    for pre in prev[cur]:
        path.push(pre); dfs(path, pre); path.pop()
```

BFS discovers words in nondecreasing distance, so `dist` is the true shortest distance. An edge `p -> t` enters `prev[t]` exactly when `dist[t] = dist[p] + 1`: either `t` is new at this level, or it was already found at the same level. Edges from earlier levels are impossible because such a `t` has been removed from `words` and `dist[t] < step`. Hence `prev` is exactly the shortest-path DAG, and the backward DFS enumerates each path from `endWord` to `beginWord` in it once - distinct predecessor choices give distinct paths. Reversing yields the required sequences.

## Complexity

- **Time:** BFS is `O(N * L * 26 * L)` - `N` words, `L` positions, 26 substitutions, `O(L)` to build each candidate - plus the output size for the DFS.
- **Space:** `O(N * L)` for `dist`, `prev` and the queue, plus the output.

## Edge cases

- `endWord` not in `wordList`: return `[]` immediately.
- `endWord` present but unreachable: BFS exhausts, `found` stays false, return `[]`.
- `beginWord` appears in `wordList`: it is discarded from the set so it is never expanded twice.
- Several equally short chains: all are collected because `prev` stores a set of predecessors.
- Words of length 1: the mutation loop still works, since every letter is a one-letter change.
