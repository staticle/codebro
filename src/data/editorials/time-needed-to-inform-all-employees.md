A company is a tree: `manager[i]` is the direct manager of employee `i`, `manager[headID] = -1`, and each employee `i` needs `informTime[i]` minutes to tell all of their direct reports, who then start spreading the news. Return the total minutes until every employee knows. With up to `10^5` employees, the naive traps are summing all `informTime` values (wrong - employees work in parallel) and doing a plain BFS by levels (wrong - branches have different delays, so depth is not time).

## The key observation

Information flows down the tree, and everyone at a node hears at the same moment; the last employee to hear is the deepest - in weighted time - leaf. An employee's hearing time is the sum of `informTime` along the path from the head, excluding the employee's own time and including every ancestor. So the answer is the maximum weighted root-to-leaf path.

## Approach

The reference solution builds the reporting tree and runs one DFS that returns, for each employee, the time until their whole subtree is informed:

- Build adjacency `g` where `g[manager[i]]` gets `i` for every employee. (`manager[headID] = -1` puts the head under key `-1`, which is never visited because the search starts at `headID`.)
- `dfs(i)`: start with `0`; for each direct report `j`, take `max(dfs(j) + informTime[i])`; return the result.
- Return `dfs(headID)`.

```text
g = defaultdict(list)
for i, boss in enumerate(manager):
    g[boss].append(i)

dfs(i):
    ans = 0
    for j in g[i]:
        ans = max(ans, dfs(j) + informTime[i])
    return ans

return dfs(headID)
```

The head starts at time 0, and a leaf has no reports, so `dfs(leaf) = 0`.

The invariant is that `dfs(i)` equals the time from the instant `i` learns the news until every employee in `i`'s subtree knows it. A leaf needs 0. Otherwise `i` spends `informTime[i]` minutes informing all reports simultaneously, and each subtree `j` then needs `dfs(j)` more; the slowest branch determines completion, hence the maximum. Induction on subtree height proves it for every node, and the head learns at time 0, so `dfs(headID)` is the answer.

## Complexity

- **Time:** `O(n)` - each employee appears once as a child and is visited once.
- **Space:** `O(n)` for the adjacency lists plus `O(h)` recursion stack, `h` up to `n` for a chain.

## Edge cases

- `n = 1`: the head has no reports, so the answer is 0.
- A star: everyone is informed after `informTime[headID]` minutes.
- A chain: the answer is the sum of all internal inform times.
- `informTime[i] = 0` for leaves is respected - their `dfs` returns 0 regardless.
- `headID` need not be 0; starting from it ignores the `-1` bucket.
