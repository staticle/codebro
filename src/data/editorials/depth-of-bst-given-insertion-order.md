We insert the values of `order`, a permutation of `1..n`, into an empty binary search tree, one at a time, and must return the tree's depth (the number of nodes on the longest root-to-leaf path). With $n$ up to $10^5$, the naive trap is to actually build the tree with node objects and pointer chasing: a sorted or reverse-sorted order degenerates into a chain and insertion costs $O(n^2)$. But we never need the tree itself - only each node's depth - and a node's depth is fully determined by its neighbours in sorted order.

## The key observation

When $v$ is inserted, the search descends from the root and stops at the gap between $v$'s predecessor and successor among keys already present. The parent is the last node on that path, which is one of those two neighbours. Adjacent keys in sorted order are always ancestor-related (no key lies between them), so the deeper of the two was inserted later - and the later-inserted neighbour is exactly the parent. Hence `depth(v) = 1 + max(depth(pred), depth(succ))`, with sentinels at depth 0 to avoid bounds checks.

## Approach

Keep an ordered map from key to depth, seeded with sentinels `0` and `+infinity` (both depth 0) and the root `order[0]` at depth 1. For every remaining value, look up the depths of its predecessor and successor, take one plus their maximum, update the running answer and insert the key. The Rust reference uses a `BTreeMap`; the Python and JavaScript ports keep parallel sorted arrays and find the insertion point with binary search.

```text
depths = ordered map { 0: 0, +infinity: 0, order[0]: 1 }
ans = 1
for v in order[1:]:
    lo = depth of greatest key < v   (0 if none)
    hi = depth of smallest key >= v  (0 if none)
    d = 1 + max(lo, hi)
    ans = max(ans, d)
    depths[v] = d
return ans
```

Invariant: after processing a prefix of `order`, the map holds exactly the keys inserted so far, each with its true depth in the BST built from that prefix. The induction step is the observation above: the new node's parent is the deeper of its two sorted neighbours, so `d` is its real depth. The root starts at depth 1 because depth counts nodes, not edges.

## Complexity

- **Time:** $O(n \log n)$ with an ordered map or balanced tree. The array-backed ports pay $O(\log n)$ for the binary search but $O(n)$ for the insertion shift, i.e. $O(n^2)$ worst case.
- **Space:** $O(n)$ for the map.

## Edge cases

- `n == 1`: the root alone, depth 1.
- Sorted order: a right chain of depth $n$.
- Reverse-sorted order: a left chain of depth $n$.
- Zig-zag order: the deeper neighbour decides the parent, which the maximum handles.
- The sentinels are safe because `order` is a permutation of `1..n`, so every key lies strictly between 0 and infinity.
- Duplicate keys cannot occur, so each insertion is a new map entry.
