Given the root of a binary tree with unique values, one operation swaps the values of two nodes on the same level. Return the minimum number of swaps that makes every level strictly increasing. Swaps never move values between levels, so each level is an independent subproblem. The trap is to sort a level with adjacent swaps (bubble sort), which is not minimal, or to greedily swap values without following the permutation cycles.

## The key observation

After sorting a copy of a level's values, replace each value by its rank in that sorted order. The level becomes a permutation `p` of `0..m-1`, and sorting the level means turning `p` into the identity. The minimum number of arbitrary swaps needed to sort a permutation is `sum(cycle length - 1)`: a cycle of length `L` needs exactly `L - 1` swaps, and each swap can reduce the total by at most one, so this is both achievable and optimal.

## Approach

- BFS the tree level by level with a queue, taking the queue size to delimit each level.
- For a level's values `t`: sort a copy `alls`, build a map `value -> rank`, and rewrite `t` in terms of ranks.
- Walk `i` from left to right; while `t[i] != i`, swap `t[i]` with `t[t[i]]` and count one operation.
- Add the per-level counts.

```text
ans = 0
q = [root]
while q not empty:
    t = []
    for n = q.size() times:
        node = q.pop()
        t.append(node.val)
        push node.left and node.right if present
    alls = sorted(t)
    rank = { value: index in alls }
    p = [rank[v] for v in t]
    for i in 0..len(p)-1:
        while p[i] != i:
            swap p[i], p[p[i]]
            ans += 1
return ans
```

The BFS visits every node once and groups exactly one level per outer iteration. The rank map is a bijection because values are unique, so `p` is a permutation and sorting the level is equivalent to sorting `p`. The inner `while` only swaps an element into its final place: when `p[i] != i`, the swap puts the value `i` at index `i`, and no correctly placed element is ever moved out. Each executed swap therefore fixes one element; a cycle of length `L` performs exactly `L - 1` swaps, and the total is the known minimum. Summing over levels is valid because levels do not interact.

## Complexity

- **Time:** `O(N log N)` - BFS is `O(N)`, sorting all levels together is at most `O(N log N)`, and the swap loop executes at most `N` times overall.
- **Space:** `O(N)` for the queue and the per-level lists.

## Edge cases

- Levels already sorted: every `p[i] == i`, answer `0`.
- Single-node levels contribute nothing.
- A skewed tree has one node per level, so the answer is `0`.
- Values are guaranteed unique; with duplicates the rank map would not be a permutation.
- A level can decompose into several cycles; each is counted independently.
- Missing children are simply not enqueued.
