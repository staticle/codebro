Each boy may invite at most one girl and each girl may accept at most one invitation, so an accepted invitation is an edge chosen from the `1`-entries of `grid` such that no boy and no girl is used twice. The task is therefore to find a **maximum bipartite matching** between boys and girls. The naive trap is greedy: let each boy take the first free girl he likes. In `grid = [[1,1],[1,0]]` greedy gives boy 0 girl 0, leaving boy 1 with nothing, while the optimum is boy 0 to girl 1 and boy 1 to girl 0. A locally free girl is not necessarily the right one, so choices must be revisable.

## Approach

The reference is Kuhn's algorithm. Keep `match[j]`, the boy currently assigned to girl `j` (or `-1`), and process boys one at a time. For boy `i`, run a DFS that looks for an **augmenting path**: an alternating sequence girl, matched boy, girl, matched boy, ... ending at a free girl. When one is found, flip every edge along the path by reassigning `match`, which raises the matching size by exactly one.

1. Initialize `match[j] = -1` for all girls and `answer = 0`.
2. For each boy `i`, create a fresh `visited` set of girls and call `find(i)`.
3. In `find(i)`, scan the row `grid[i]`. Skip a girl if there is no edge or she was already visited during this attempt.
4. Mark the girl visited. If she is free, or if the boy she is matched with can be re-matched through `find(match[j])`, assign `match[j] = i` and return true.
5. If no girl works, return false; otherwise increment `answer`.

```text
find(i):
    for j where grid[i][j] == 1:
        if j in visited: continue
        visited.add(j)
        if match[j] == -1 or find(match[j]):
            match[j] = i
            return true
    return false

match = [-1] * n
answer = 0
for i in 0..m-1:
    visited = empty set
    if find(i): answer += 1
return answer
```

The `visited` set is what makes the search terminate: within one augmentation attempt each girl is explored once, so recursive rematching cannot cycle. The invariant is that after boy `i` is processed, `match` is a maximum matching of the subgraph induced by boys `0..i`. Adding one boy can raise the maximum by at most one, and `find(i)` raises it exactly when an augmenting path exists - otherwise no matching involving boy `i` can be larger, so the previous maximum stands. By induction the final matching is maximum for all boys, and by Berge's theorem a matching with no augmenting path is maximum.

## Complexity

- **Time:** `O(m^2 n)` - each of the `m` DFS calls scans at most every edge of the bipartite graph (`m * n`) because each girl is visited once per call.
- **Space:** `O(n)` for `match` and the visited set, plus `O(m)` recursion depth in the worst case.

## Edge cases

- An all-zero grid: every `find` fails and the answer is `0`.
- More boys than girls: the answer saturates at `n`, since each girl accepts at most one.
- A fully connected grid: the answer is `min(m, n)`.
- A boy with no `1` in his row simply contributes nothing.
- Single row or column: the matching is at most one edge.
