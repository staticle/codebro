Given a tree with node values up to `10^9`, choose two subtrees that share no node and maximize the XOR of their value sums. With `n <= 5 * 10^4`, checking all pairs is `O(n^2)` - about 2.5 billion pairs. The trap is comparing only ancestor-descendant pairs, which are exactly the overlapping ones; disjoint subtrees usually live in different branches. The reference combines a subtree-sum DFS with a binary trie.

## Approach

- Root the tree at `0` and compute `s[i]`, the sum of values in subtree `i`, with a post-order DFS.
- Maintain a binary trie of subtree sums. Sums are at most `5 * 10^4 * 10^9 = 5 * 10^13 < 2^46`, so the trie uses bits `47` down to `0`.
- Traverse again in post-order. At node `i`: first query the trie for the best XOR with `s[i]` and update the answer; then recurse into the children; then insert `s[i]`.

```text
s[i] = subtree sum (post-order DFS)
trie = empty
ans = 0
dfs2(i):
    ans = max(ans, trie.query(s[i]))
    for child j of i: dfs2(j)
    trie.insert(s[i])
dfs2(0)
return ans
```

In post-order a node is inserted only after its whole subtree is processed, and a node queries before descending. So when `i` queries, the trie holds exactly the sums of nodes `u` whose processing already finished: such a `u` is neither an ancestor nor a descendant of `i`, so the two subtrees are disjoint. Conversely, for any disjoint pair the later one in post-order queries while the earlier one is already inserted, so every disjoint pair is considered. The trie query maximizes XOR with a stored value by greedily taking the opposite bit at each level from the most significant down; the exchange argument shows no stored value can beat the greedy prefix. Initializing `ans = 0` also covers the case where no pair exists.

## Complexity

- **Time:** `O(n * B)` with `B = 48` - each node is inserted once and queried once, each in `B` steps.
- **Space:** `O(n * B)` for the trie in the worst case, plus `O(n)` for the sums and adjacency.

## Edge cases

- No two disjoint subtrees (a 2-node tree, or a 3-node chain where every subtree overlaps): the answer stays `0`.
- Leaves are valid one-node subtrees, so two leaves in different branches always form a pair.
- A legitimate XOR may be `0`; returning `0` for "impossible" matches the statement.
- Sums reach `5 * 10^13` and need 64-bit integers.
- A skewed tree can be deep; an iterative post-order avoids stack overflow.
- The trie must use fixed levels including leading zeros, so numbers of different magnitudes compare correctly.
