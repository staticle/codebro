Alice and Bob each need to reach every node, but Alice may use only type-1 and type-3 edges, Bob only type-2 and type-3. We want to delete as many edges as possible while both remain connected, or report `-1`. The trap is judging each person's connectivity independently: a type-3 edge serves both, so counting it as removable for one person while it is essential for the other overcounts. The right model is two union-finds that share the type-3 decisions.

## Approach

- Create a union-find for Alice and one for Bob over nodes `1..n`, each tracking its component count.
- First pass over type-3 edges: if Alice's union succeeds, keep the edge and also union it in Bob's structure; if it fails, the endpoints are already connected for Alice, so count the edge as removable.
- Second pass over type-1 edges: attempt Alice's union; a failure means the edge is redundant and counts as removable.
- Do the same for type-2 edges with Bob's structure.
- If both structures have a single component, return the removable count; otherwise return `-1`.

```text
ufa = UnionFind(n)
ufb = UnionFind(n)
ans = 0
for (t, u, v) in edges:
    if t == 3:
        if ufa.union(u, v):
            ufb.union(u, v)
        else:
            ans += 1
for (t, u, v) in edges:
    if t == 1 and not ufa.union(u, v): ans += 1
    if t == 2 and not ufb.union(u, v): ans += 1
return ans if ufa.count == 1 and ufb.count == 1 else -1
```

A failed union means the endpoints are already connected, so the edge adds nothing to that person's reachability and is safely removable. Every kept edge merges two components, so each structure ends with exactly a spanning forest - the minimum number of edges that can connect `n` nodes. Processing type-3 edges first is optimal: after that pass both structures have the same partition, because exactly the same edges were applied to each, so a type-3 edge redundant for Alice is redundant for Bob too. Shared edges are thus kept wherever possible, and a later type-specific edge is only kept when the shared ones could not connect those components. Exchanging a type-specific edge for a type-3 edge never hurts, since the type-3 serves both people. The component checks at the end decide whether full traversal is possible at all.

## Complexity

- **Time:** `O(E α(n))` - two linear passes with near-constant union-find operations.
- **Space:** `O(n)` for the two parent/size arrays.

## Edge cases

- One person cannot connect all nodes: return `-1`, even if the other can.
- `n = 1`: both structures start connected, so every edge is removable.
- Redundant parallel edges between the same pair: later copies fail their union and are counted.
- A type-3 edge that is redundant for Alice is never needed by Bob either, thanks to the shared partition after the first pass.
- Already a spanning tree: no removable edges, answer 0.
