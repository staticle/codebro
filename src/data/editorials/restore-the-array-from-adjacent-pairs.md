Every consecutive pair of a hidden array of unique values is given, in arbitrary order and orientation, and we must return any array consistent with them. The pairs form a path graph on the values, so the naive traps - trying permutations, or sorting pairs and hoping they line up - are unnecessary. One endpoint plus a walk along unused edges reconstructs everything in linear time.

## Approach

- Build an adjacency map: for each pair `[u, v]`, append `v` to `g[u]` and `u` to `g[v]`.
- Find any value whose neighbor list has length 1 - an endpoint of the path - and seed `ans[0] = it`, `ans[1] = its only neighbor`.
- For `i = 2 .. n-1`, look at the (exactly two) neighbors of `ans[i-1]` and take the one that is not `ans[i-2]`.

```text
g = map from value to list of neighbors
for [u, v] in adjacentPairs:
    g[u].append(v)
    g[v].append(u)
n = len(adjacentPairs) + 1
ans = array of n
for value, neighbors in g:
    if len(neighbors) == 1:
        ans[0] = value
        ans[1] = neighbors[0]
        break
for i = 2 .. n-1:
    v = g[ans[i-1]]
    ans[i] = v[0] if v[1] == ans[i-2] else v[1]
return ans
```

The graph contains exactly the `n-1` adjacency edges of the hidden array, and since the values are unique and the array is a single chain, it is a path: two nodes have degree 1 and every other node has degree 2. Starting at an endpoint, the rule "move to the neighbor other than the previous node" follows the path in order. By induction, `ans[0..i]` is the unique simple path from that endpoint covering `i+1` nodes, and `ans[i]` still has an unvisited neighbor while `i < n-1`. Reversing the returned array would also be valid, which is why any solution is accepted.

## Complexity

- **Time:** `O(n)` - each pair is processed twice and each node is visited once.
- **Space:** `O(n)` for the adjacency map.

## Edge cases

- `n = 2`: a single pair, returned as is.
- Negative values: the map is keyed by value, so no offset arithmetic is needed (an array indexed by value would have to shift the `-10^5 .. 10^5` range).
- Pairs given reversed: the undirected adjacency handles both orientations.
- Internal nodes always have exactly two neighbors, so indexing `v[1]` is safe.
- The endpoint search always succeeds because a path has two endpoints.
