`n` people start with no friendships. A list of restrictions forbids certain pairs from ever becoming connected - directly or through a chain - and requests arrive in order: accept a request if the resulting friendship does not connect a restricted pair, and on acceptance the two people become friends for all later requests. Return the accept/reject verdict per request. All three inputs are bounded by 1000, so the trap is rebuilding the whole connectivity graph per request, or checking only direct friendships and missing an indirect violation.

## The key observation

Friendship is transitive, so the state is a partition of people into connected components: union-find. A restriction `[x, y]` is violated exactly when the components containing `x` and `y` get merged, and components only ever grow - once a restriction is violated it stays violated. So it is enough to maintain the invariant "no component contains both ends of a restriction" and to check it only at the moment of a merge.

## Approach

Initialize a disjoint-set structure with path-compressed finds. For each request `(u, v)`:

- If `find(u) == find(v)` they are already connected: accept, and skip the scan.
- Otherwise test every restriction `(x, y)`: if the component pair `{find(x), find(y)}` equals `{find(u), find(v)}` in either order, the merge would violate it.
- Accept and union only when no restriction blocks it.

```text
parent[i] = i
ans = []
for (u, v) in requests:
    pu = find(u)
    pv = find(v)
    if pu == pv:
        ans.push(true)
        continue
    ok = true
    for (x, y) in restrictions:
        px = find(x)
        py = find(y)
        if (px == pu and py == pv) or (px == pv and py == pu):
            ok = false
            break
    ans.push(ok)
    if ok:
        parent[pu] = pv
return ans
```

The invariant is that after every processed request each component is exactly a set of people linked by accepted friendships, and no component contains both ends of any restriction. Initially every component is a singleton and `x != y`, so it holds. A request inside one component adds nothing and is correctly accepted. Otherwise the only new connections are between the two components, so a restriction becomes internal exactly when its endpoints are those two components - precisely what the scan checks. If none matches, merging preserves the invariant; if one does, merging is exactly the forbidden indirect friendship and the request is rejected without changing anything. Hence each verdict matches the definition.

## Complexity

- **Time:** `O((n + m * R) * log n)` worst case for `m` requests and `R` restrictions - each request may scan all restrictions, and path compression alone gives amortized logarithmic finds (union by rank would make it inverse-Ackermann).
- **Space:** `O(n)` for the parent array.

## Edge cases

- Already direct friends: same component, still accepted, no restriction scan.
- No restrictions: every request is accepted.
- A restriction between two people still isolated: it blocks only when those two components finally merge.
- Repeating an accepted request: same component, accepted again.
- Multiple restrictions across the same component pair: the first match rejects.
- Duplicate restrictions are harmless: the scan just finds the same blocking pair twice.
- Union without rank can build a deep tree, but path compression keeps subsequent finds cheap.
