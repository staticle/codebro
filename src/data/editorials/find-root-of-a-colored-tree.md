An undirected tree with node colors `R`, `B`, `W`; a root is valid when the tree oriented from it is binary (at most two children per node) and every depth level is monochromatic, following one of the three cyclic orders. With `n` up to $10^5$, the trap is trying every root and running a BFS for each - $O(n^2)$ - or checking only degrees while ignoring the colors.

## The key observation

Encode `W = 0, R = 1, B = 2`. All three allowed sequences are the same cycle `c, c+1, c+2, ...` mod 3, so if the root has color `c`, every node at depth `d` must have color `(c + d) mod 3`. In particular a parent's color is always one less (mod 3) than its child's, and no edge may join equal colors.

## Approach

Count the colors among each node's neighbors. For a node `u` of color `c`, a neighbor of color `c-1 (mod 3)` could only be its parent (at most one), neighbors of color `c+1` are children, and a neighbor of color `c` can never be adjacent in a valid orientation. So reject immediately if any node has a same-colored neighbor, or two neighbors of color `c-1`. A node is a root candidate when it additionally has no neighbor of color `c-1` (nothing to be its parent) and degree at most two (a root has no parent, so its degree is its child count).

```text
d = {W: 0, R: 1, B: 2}
ans = -1
for u in nodes:
    if degree(u) > 3: return -1
    cnt = counts of neighbor colors
    c = d[colors[u]]
    if cnt[c] > 0 or cnt[(c + 2) % 3] > 1: return -1
    if degree(u) < 3 and cnt[(c + 2) % 3] == 0: ans = u
return ans
```

If the checks pass and `u` is chosen as root, every neighbor of `u` has color `c+1` and takes `u` as parent; inductively a node `v` has at most one neighbor of color `c_v - 1` (its parent) and every other neighbor is a child of color `c_v + 1`, so all depths follow the cycle. Degrees above three are impossible in the input, and a non-root of degree three gets exactly two children, so the binary property holds. At most one candidate can exist - any other node has its parent-colored neighbor - so returning the last one found is safe.

## Complexity

- **Time:** $O(n)$ - build the adjacency once, constant work per node.
- **Space:** $O(n)$ for the adjacency lists.

## Edge cases

- Two nodes: the root is the endpoint whose neighbor has color one greater.
- A path colored `RBRB`: the middle `B` has two `R` neighbors, returns -1.
- A star with three leaves: the center has degree 3, so it cannot be root, and no leaf has a valid parent color - returns -1.
- Degree 3 is fine for non-roots - one parent, two children.
- No candidate: returns -1.
