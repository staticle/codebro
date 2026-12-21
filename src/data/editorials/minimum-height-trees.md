A tree of `n` nodes can be rooted anywhere, and the height is the longest downward path from the chosen root. We want every root that minimizes that height. Trying every root with a fresh traversal costs `O(n^2)`, which is too slow at `n = 2 * 10^4`. The structure that saves us: the minimizing roots are always the one or two nodes at the middle of a longest path, and those can be found by repeatedly peeling leaves.

## The key observation

A leaf of the tree is never a good root - rooting at a leaf puts its only neighbor at depth one and the far end of the tree much deeper. More generally, every node on the outermost layer is dominated by moving one step inward. Removing all current leaves shortens every candidate's worst branch, so the process converges on the center. A tree has either one center or two adjacent centers, which matches the fact that the answer has at most two nodes.

## Approach

Handle `n == 1` separately: node `0` is the only root. Otherwise build adjacency lists and a degree count, and enqueue every node with degree `1`.

Process the queue in layers. For each layer, clear the answer list, then for every leaf in it: append the leaf to the answer, and for each neighbor decrement its degree, enqueuing the neighbor when its degree becomes `1`.

When the queue empties, the answer holds the last layer - the center(s) of the tree.

```text
if n == 1: return [0]
build g, degree
q = all nodes with degree 1
while q not empty:
    ans = []
    for each node a in the current layer:
        ans.append(a)
        for b in g[a]:
            degree[b] -= 1
            if degree[b] == 1: q.append(b)
return ans
```

Each round deletes exactly the current leaves, so the remaining graph is still a tree, and its diameter is the original diameter shortened by two (one endpoint from each side). After enough rounds only the middle of that diameter remains, and at that point no node has degree greater than one - the survivors are the centers. Every removed node had a neighbor one step closer to the center, so its eccentricity was strictly larger; hence no removed node can be a minimum-height root. The centers achieve the minimum eccentricity, so the final layer is exactly the set of minimum height trees. The layering matters: nodes enqueued during a round belong to the next round and must not be mixed into the current answer.

## Complexity

- **Time:** `O(n)` - each node enters the queue once and each edge is examined once from each endpoint.
- **Space:** `O(n)` for the adjacency lists, degree array and queue.

## Edge cases

- `n = 1` with no edges: returns `[0]`.
- Two nodes connected: both have degree one, both are returned.
- A star: the hub is the only center, returned alone.
- A long path: one center for odd node counts, two adjacent centers for even counts.
- Edges given in arbitrary order and orientation: the undirected adjacency list ignores both.
