Count downward paths in a binary tree whose values sum to `targetSum`. A path may start and end anywhere, as long as it goes from parent to child, and node values can be negative - up to $10^9$ in magnitude. The naive trap is to start a fresh traversal from every node, giving $O(n^2)$ work for $n$ up to 1000, or to reach for a sliding window, which silently assumes non-negative values.

## The key observation

Give each node the prefix sum of the root-to-node path. For two nodes $u$ (an ancestor) and $v$, the path from the child of $u$ down to $v$ sums to $pref(v) - pref(u)$, taking $pref = 0$ for the empty prefix above the root. So the number of target-sum paths ending at $v$ is the number of prefixes on the current root-to-$v$ path equal to $pref(v) - targetSum$. A hash map of prefix frequencies answers that in $O(1)$.

## Approach

DFS with a map `cnt`, starting with `cnt[0] = 1` for the empty prefix. At each node:

- add the node value to the running sum `s`;
- count `cnt[s - targetSum]` - these are the valid paths ending here;
- increment `cnt[s]`, recurse into both children, then decrement it, restoring the map for the sibling subtree.

The map must only contain ancestors of the current node, which the decrement guarantees.

```text
cnt = {0: 1}
dfs(node, s):
    if node is null: return 0
    s += node.val
    ans = cnt.get(s - targetSum, 0)
    cnt[s] += 1
    ans += dfs(node.left, s)
    ans += dfs(node.right, s)
    cnt[s] -= 1
    return ans
return dfs(root, 0)
```

At node $v$ with prefix $s$, every ancestor $u$ whose prefix equals $s - targetSum$ defines exactly one path from the child of $u$ (or the root, for the empty prefix) to $v$ with the required sum. Every downward path has a unique bottom node and a unique top node, so summing over all $v$ counts each path exactly once. The invariant that `cnt` holds the prefix frequencies of the current path is maintained by the paired increments and decrements around the recursion.

## Complexity

- **Time:** $O(n)$ - each node does constant map work.
- **Space:** $O(h)$ for the recursion and up to $O(n)$ distinct prefix sums in the map.

## Edge cases

- Empty tree: 0.
- `targetSum` equal to a single node's value: that node counts a path of length one.
- Zero-valued nodes with `targetSum = 0`: paths of several nodes and single zero nodes all count, which is why frequencies matter, not just presence.
- Negative values: the same prefix can repeat, and the map counts multiplicities.
- Paths that do not pass through the root are counted the same way.
