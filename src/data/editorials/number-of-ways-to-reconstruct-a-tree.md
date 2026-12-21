`pairs` lists exactly the ancestor-descendant relations of some rooted tree - every comparable pair, not just the edges - and we decide whether zero, one, or several rooted trees produce that relation. Trying parent assignments is exponential; the pair set itself pins the structure down almost completely, because degrees in the pair graph encode depth.

## The key observation

- The root is an ancestor of every other node, so it is adjacent to all of them: its degree is `N-1`, the maximum.
- If `p` is the parent of `x`, every neighbor of `x` is either `p` or a neighbor of `p`: a node comparable to `x` is also comparable to `p`. In particular `deg(p) >= deg(x)`.
- Among the ancestors of `x`, the parent has the smallest degree, since it is a descendant of all the others. Ancestors have degree at least `deg(x)`; descendants have degree at most `deg(x)`.
- Therefore the first neighbor of `x` in ascending degree order is its parent - or a node of equal degree, in which case the parent-child orientation is not forced.

## Approach

- Build adjacency sets from `pairs`, and mark `g[i][i]` for every node that appears.
- Sort the nodes by degree ascending.
- For each `x` in that order, find the first later node `y` adjacent to `x`.
- If no such `y` exists, `x` is a candidate root; count it.
- Otherwise `y` is the parent candidate: if `deg(x) == deg(y)`, mark ambiguity; then verify that every neighbor `z` of `x` satisfies `g[y][z]` (so `z` is `y` itself or comparable with `y`). Any failure means the pair set is inconsistent: return 0.
- At the end: more than one root candidate returns 0; ambiguity returns 2; otherwise 1.

```text
nodes = nodes appearing in pairs, g[i][i] = true
sort nodes by degree ascending
equal = false; roots = 0
for i, x in nodes:
    j = first index > i with g[x][nodes[j]]
    if none: roots += 1
    else:
        y = nodes[j]
        if deg(x) == deg(y): equal = true
        for z in neighbors(x):
            if not g[y][z]: return 0
if roots > 1: return 0
return 2 if equal else 1
```

Only the root lacks an ancestor, so any other node has a later neighbor of degree at least its own - more than one root candidate is impossible. For a non-root `x` the first later neighbor is the minimum-degree ancestor, i.e. the parent. The subset check is the necessary condition that `x`'s neighborhood is consistent with `y` being its parent, and a violation cannot be repaired by choosing a different tree. When degrees tie, `x` and `y` are interchangeable as parent and child and both orientations yield valid trees, so at least two exist. If all checks pass, assigning each node the parent found gives an acyclic structure (parents come later in the order) with a single root, i.e. a valid tree.

## Complexity

- **Time:** $O(N^2 + P)$ for at most `N = 500` distinct nodes and `P` pairs - sorting plus a linear scan and a subset check per node.
- **Space:** $O(N^2)$ for the adjacency matrix.

## Edge cases

- A single pair `[1,2]`: either node can be the root, answer 2.
- Disconnected groups of pairs: two root candidates, answer 0.
- A star: exactly one root, answer 1.
- A chain: degrees may all tie, giving answer 2, or be distinct, giving 1.
- Values up to 500: the matrix is indexed directly by node value.
- Two nodes both adjacent to everything: caught by the `equal` flag or the root count.
