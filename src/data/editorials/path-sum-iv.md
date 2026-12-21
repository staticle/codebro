A tree of depth below 5 is encoded as three-digit numbers `dpv`: depth, position within the level (1-indexed as in a full binary tree), value. Sum the values along every root-to-leaf path. The tiny depth bound is the whole point: no tree needs to be built - a hash map from `(depth, position)` to value plus a four-level DFS is enough. The naive traps are treating every node as a leaf, summing nodes instead of paths (a shared prefix must be counted once per leaf, not once total), and computing child positions with the wrong 1-indexing.

## Approach

- Build `map` from `num // 10` to `num % 10` - the key packs depth and position, e.g. `215` becomes `21 -> 5`.
- DFS from the root key `11` with a running path sum `t`:
  - If the key is missing, stop.
  - `t += map[key]`.
  - Decode `depth, pos = divmod(key, 10)`.
  - Child keys: left `= (depth+1)*10 + 2*pos - 1`, right `= left + 1`.
  - If neither child is present, this is a leaf: add `t` to the answer.
  - Otherwise recurse into both children (a missing one returns immediately).
- Return the accumulated answer.

```text
map = { num // 10 : num % 10 for num in nums }
ans = 0

dfs(key, t):
    if key not in map: return
    t = t + map[key]
    depth, pos = divmod(key, 10)
    left  = (depth + 1) * 10 + 2*pos - 1
    right = left + 1
    if left not in map and right not in map:
        ans = ans + t
        return
    dfs(left, t)
    dfs(right, t)

dfs(11, 0)
return ans
```

In a full binary tree with 1-indexed positions, the children of position `p` are `2p - 1` and `2p`, so the key arithmetic enumerates exactly the tree's edges, and a `(depth, position)` pair is unique per node - the map never confuses two nodes. The DFS carries `t` as the sum from the root to the current node: it adds the current value once per visit, and a shared prefix is added again on the other branch, which is correct because each root-to-leaf path counts separately. A node counts as a leaf exactly when neither child key exists, so one-child nodes continue the path instead of terminating it, and the answer is the sum over all root-to-leaf paths.

## Complexity

- **Time:** `O(n)` - each encoded node is visited once, with constant-time map lookups.
- **Space:** `O(n)` for the map and `O(1)` for the recursion, since depth is below 5.

## Edge cases

- Single node `[113]`: one leaf, answer `3`.
- Value digit `0` (`[110]`): contributes zero but is a valid node - presence must be tested with `in`/`has`, not by truthiness of the value.
- A one-child node: not a leaf; the path continues through it.
- `[113,221]`: the second node is the root's right child, so the answer is `3 + 1 = 4`.
- Unsorted input: the map does not care; the statement guarantees sorted, but the algorithm does not rely on it.
- Positions up to 8 at depth 4: the packed keys stay small integers.

