Every node defines a subtree sum - the total of all values in the subtree rooted at that node - and the task is to return the sum or sums that occur most often, including every value tied for the maximum frequency. There are exactly `n` subtree sums, one per node. The naive trap is computing each node's sum independently: on a skewed tree that re-walks long paths and costs $O(n^2)$. Another trap is deciding the winners too early, before the whole tree has been counted.

## The key observation

The subtree sum of a node is `node.val` plus the subtree sums of its two children. A post-order DFS computes the children first and gets their sums back as return values, so one traversal yields every subtree sum in constant work per node. A hash map then counts how often each sum appears while the traversal runs.

## Approach

- `dfs(node)` returns the subtree sum: `0` for a null child; otherwise `s = node.val + dfs(left) + dfs(right)`.
- Before returning `s`, increment its count in the map and update the running maximum frequency.
- Run `dfs(root)`, then collect every map entry whose count equals the maximum.

```text
cnt = empty map
mx = 0
dfs(node):
    if node is null:
        return 0
    s = node.val + dfs(node.left) + dfs(node.right)
    cnt[s] += 1
    mx = max(mx, cnt[s])
    return s
dfs(root)
answer = [value for value, count in cnt where count == mx]
return answer
```

By induction on subtree height, `dfs` returns the exact subtree sum: a leaf returns its value, and an internal node returns its value plus the exact sums of its children. Every node is visited exactly once, so each subtree sum is inserted exactly once and `cnt[v]` ends up equal to the number of nodes whose subtree sums to `v`. The running `mx` is the largest of those counts, so the final filter returns exactly the most frequent sums - all of them, as required for ties.

## Complexity

- **Time:** `O(n)` - one visit per node, with expected `O(1)` hash-map updates.
- **Space:** `O(n)` - the frequency map, plus `O(h)` recursion stack (`O(n)` in the worst case).

## Edge cases

- A single node: the answer is its value.
- All subtree sums distinct: every value is returned.
- Negative node values: sums can be negative; nothing assumes positivity.
- Ties for the maximum frequency: all tied values are returned, in any order.
- A skewed tree of $10^4$ nodes: correct, but the recursion depth equals the height.
