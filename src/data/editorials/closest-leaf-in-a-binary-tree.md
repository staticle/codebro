In a binary tree with unique values, find the leaf nearest in edge count to the node with value `k`, where a leaf has no children. The naive trap is searching only `k`'s subtree: the nearest leaf may sit in another branch, reached by climbing to an ancestor - in the third example, node `2`'s nearest leaf is its sibling `3`, not `6` deeper in its own subtree. Distance here is a graph distance on the tree, so the tree should be treated as an undirected graph.

## The key observation

Ignoring direction, a tree is an undirected graph in which the path between any two nodes is unique, so distance is just the number of edges on that path. Starting from `k`, a breadth-first search visits nodes in non-decreasing distance, so the first leaf it reaches is a nearest one.

## Approach

- DFS the tree, recording for every node an edge to its parent and to each child, building an adjacency map.
- Start BFS from the node whose value is `k`, marking it visited.
- Pop a node; if it has no children, return its value.
- Otherwise enqueue every unvisited neighbour - parent and children alike.

```text
graph = {}
dfs(node, parent):
    if node:
        graph[node].add(parent); graph[parent].add(node)
        dfs(node.left, node); dfs(node.right, node)

dfs(root, null)
q = [node with value k]; visited = {that node}
while q:
    node = q.pop_front()
    if node.left == node.right:      # no children: a leaf
        return node.val
    for nxt in graph[node]:
        if nxt not visited:
            visited.add(nxt); q.push(nxt)
```

The graph built by DFS contains exactly the tree's edges, so graph distances equal tree distances. BFS explores level by level; therefore when it dequeues a leaf, no leaf at a smaller distance can remain undiscovered. Every node is connected, so some leaf is eventually reached. Checking the start node handles the case where `k` itself is a leaf.

## Complexity

- **Time:** `O(N)` - DFS and BFS each touch every node and edge a constant number of times.
- **Space:** `O(N)` for the adjacency map, the visited set, and the BFS queue.

## Edge cases

- Single-node tree: the root is `k` and a leaf, so `k` is returned.
- `k` is a leaf: the BFS check returns `k` immediately.
- The nearest leaf is a sibling or an ancestor's other child (example 3 returns `3`).
- Ties: any nearest leaf is valid, and BFS returns the first encountered.
- A completely skewed tree of 1000 nodes still fits the linear bounds.
- The reference's map includes a null parent entry; the null guard in the BFS skips it.
