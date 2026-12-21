We are given `pid[i]` and its parent `ppid[i]`, forming a rooted tree with exactly one root (`ppid = 0`). Killing a process kills its whole subtree, and we must return the IDs that die when `kill` is killed, in any order. With up to $5 \cdot 10^4$ processes, the naive trap is to rescan `ppid` for children of each newly killed process - $O(n^2)$ on a chain - or to assume process IDs are array indices or contiguous.

## Approach

Build an explicit parent-to-children adjacency map, then traverse the subtree:

1. For each pair `(pid[i], ppid[i])`, append `pid[i]` to `children[ppid[i]]`.
2. Depth-first search from `kill`: append the current ID to the answer, then recurse into each child.
3. Return the collected answer.

```text
children = map from parent id to list of child ids
for i in 0..n-1:
    children[ppid[i]].append(pid[i])

ans = []
dfs(kill):
    ans.append(kill)
    for child in children[kill]:
        dfs(child)
dfs(kill)
return ans
```

The input is a genuine tree: every process has exactly one parent and only one process has parent `0`, so there are no cycles and no shared children. Killing `kill` terminates exactly its descendants, and the DFS from `kill` visits exactly `kill` plus all of its descendants - the definition of the subtree. Conversely, every process the DFS visits is reachable from `kill` by a parent chain, hence is killed too. So the answer set is exact; since the problem accepts any order, the DFS order is fine. Each process ID appears once, so the output has no duplicates.

## Complexity

- **Time:** $O(n)$ - building the map is one pass, and the DFS visits each killed process once.
- **Space:** $O(n)$ - the adjacency map plus the answer and the recursion stack.

## Edge cases

- `kill` is the root: every process is a descendant, so the answer is all `pid` values.
- `kill` is a leaf: the answer is just `[kill]`.
- A long chain of processes: recursion depth can reach $5 \cdot 10^4$; an explicit stack or BFS avoids stack limits in runtimes with small call stacks.
- Process IDs need not be contiguous or small-indexed - the map keys handle arbitrary IDs.
- A process with no children simply contributes its own ID.
