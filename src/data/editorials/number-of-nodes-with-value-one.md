A heap-shaped tree on nodes `1..n` has parent `floor(v/2)`; each query flips every node in the subtree of `queries[i]`, and we count nodes left at 1. With $n$ and $q$ up to $10^5$, simulating each flip node by node is $O(nq)$ - up to $10^{10}$ operations. The key is parity: flipping a subtree twice is the identity, so only whether each label occurs an odd number of times matters.

## Approach

- Count occurrences of each query label and keep only labels with odd counts.
- For each such label, run a DFS over its subtree toggling `tree[v] ^= 1`.
- Sum the array.

```text
tree = [0] * (n + 1)
cnt = counts of queries
for v with cnt[v] odd:
    dfs(v)

dfs(i):
    if i > n: return
    tree[i] ^= 1
    dfs(2 * i)
    dfs(2 * i + 1)

return sum(tree)
```

Node `v` is flipped by a query exactly when the queried label is an ancestor of `v` (or `v` itself), so its final value is the parity of the number of queried ancestors. XOR is commutative and associative, so the order of the flips is irrelevant and any label queried an even number of times cancels out entirely - reducing counts modulo two does not change that parity. The DFS toggles exactly the nodes of the queried subtree, so after processing all odd labels, `tree[v]` equals that parity, which is the node's actual final value. Summing counts precisely the ones.

## Complexity

- **Time:** $O(q + \sum \text{subtree sizes over odd labels}) \le O(q + n \log n)$ - the tree has depth $\lfloor \log_2 n \rfloor$, so each node lies in at most $\log n + 1$ subtrees.
- **Space:** $O(n)$ for the tree and the recursion.

## Edge cases

- `n = 3, queries = [2,3,3]`: the two 3s cancel, only node 2 ends at 1.
- A query on a leaf flips only that leaf.
- `n = 1` with query 1: the root flips to 1.
- Pairs of identical queries cancel.
- Labels near `n` have tiny subtrees; labels near 1 have large ones.
- A label queried an even number of times is skipped without any traversal.
