For each index `i`, remove `words[i]` and report the longest common prefix shared by some `k` of the remaining words, or 0 if fewer than `k` remain. With `n` up to 10^5 and total length 10^5, the naive trap is to recompute the answer for every removal, which is `O(n * total)` and hopeless.

## The key observation

A common prefix of `k` words is exactly a trie node at depth `d` whose subtree count is at least `k`, so the answer is the maximum depth of such a node after removal. Removing word `i` decreases the count of every node on its path by one. Only nodes whose count was exactly `k` can fall below `k` - call those fragile for `i`. Maintain, for each depth, how many nodes still have count at least `k`, and the answer is the largest depth with a non-zero count.

## Approach

- If `n - 1 < k`, every answer is 0.
- Build a trie; each node stores 26 children, its depth, and how many words pass through it.
- `maxDepth` is the largest depth among nodes with count at least `k`.
- `global[d]` counts nodes at depth `d` (up to `maxDepth`) with count at least `k`.
- For each word, record in `fragile[i]` the depths of nodes on its path with count exactly `k`.
- Build a segment tree over depths `1..maxDepth`, marking `global[d] > 0`.
- For each `i`: decrement its fragile depths, read the root maximum as `answer[i]`, then restore them.

```text
if n - 1 < k: return [0] * n

build trie; for each word, increment count on every node of its path
maxDepth = max depth of a node with count >= k
global[d] = number of nodes at depth d with count >= k, for d <= maxDepth
fragile[i] = depths of nodes on word i's path with count == k

tree = segment tree over 1..maxDepth storing max depth with global[d] > 0
for i in 0..n-1:
    for d in fragile[i]: update(d, global[d] - 1)
    ans[i] = 0 if tree.max() == -1 else tree.max()
    for d in fragile[i]: update(d, global[d])
return ans
```

A node at depth `d` with count at least `k` represents a prefix of length `d` shared by at least `k` words, and every group of `k` words sharing a prefix `p` produces such a node at depth `|p|`. So the answer is the deepest qualifying node. Removing word `i` subtracts one from the counts on its path, and a node drops below `k` exactly when it was `k` before - precisely what `fragile[i]` records. All other nodes keep count at least `k`, so the depth counts after the temporary decrements describe exactly the remaining words. The segment tree returns the largest depth whose count is still positive, which is the longest common prefix among some `k` remaining words. Restoring them keeps removals independent.

## Complexity

- **Time:** `O(N + F log D)` - building the trie is `O(N)` for total length `N`, and each of the at most `N` fragile entries costs one `O(log D)` update.
- **Space:** `O(N)` for the trie plus `O(D)` for the segment tree.

## Edge cases

- `k = n`: fewer than `k` words remain after any removal, so all answers are 0.
- `k = 1`: the answer becomes the longest remaining word.
- Duplicate words: counts stack, and removing one copy decrements them.
- One word being a prefix of another.
- All words identical.
- No node reaches `k`: `maxDepth` is 0 and all answers are 0.
