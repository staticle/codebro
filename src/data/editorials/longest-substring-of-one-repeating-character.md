A string is updated at single positions, and after each update we need the length of the longest run of equal characters. With $n, k \le 10^5$, recomputing the run length after every query costs $O(nk)$, which is too slow. Maintaining only the current global maximum is also a trap: an update can split the run that achieved it, and the new answer may be some shorter run that was never tracked. We need a structure where a point change repairs the answer in logarithmic time.

## The key observation

For any segment of the string only three numbers matter: the longest uniform prefix, the longest uniform suffix, and the longest uniform substring. When two adjacent segments are merged, a run either lies entirely in one child or crosses the boundary - and it can cross only when the boundary characters are equal, in which case its length is `left.suffix + right.prefix`. That merge is associative, so a segment tree over positions can maintain it.

## Approach

Build a segment tree whose leaves are characters (all three fields 1). Each internal node merges its children as above. A query changes one leaf, then re-merges the ancestors on the root path; the answer is the root's maximum.

```text
merge(left, right):
    node.len    = left.len + right.len
    node.prefix = left.prefix
    node.suffix = right.suffix
    node.best   = max(left.best, right.best)
    if s[left.r] == s[right.l]:      // the two characters around the boundary
        if left.prefix == left.len:
            node.prefix = left.len + right.prefix
        if right.suffix == right.len:
            node.suffix = right.len + left.suffix
        node.best = max(node.best, left.suffix + right.prefix)
    return node

build the tree over s
for t in 0 .. k-1:
    s[queryIndices[t]] = queryCharacters[t]
    update that leaf, re-merging every ancestor
    answer[t] = root.best
return answer
```

Invariant: every node stores the true prefix, suffix, and maximum run of its segment. It holds at the leaves. In a merge, a prefix is either left's prefix (when it does not fill left), or all of left plus right's prefix when left is uniform and the boundary matches - the condition `left.prefix == left.len` together with equal boundary characters is exactly that case. The suffix is symmetric, and a best run is either inside a child or crosses the boundary, where `left.suffix + right.prefix` is its length. These cases are exhaustive, so every merge preserves the invariant. An update rewrites one leaf and re-merges exactly the nodes whose segment contains it, restoring the invariant everywhere; the root then answers the query.

## Complexity

- **Time:** $O(n)$ to build and $O(\log n)$ per query: $O(n + k \log n)$.
- **Space:** $O(n)$ for the tree.

## Edge cases

- `n = 1`: one leaf, every answer is 1.
- A query writes the character already there: the tree is recomputed to the same values.
- The whole string uniform: the root's three fields all equal `n`.
- Alternating characters: every merge takes the maximum of the children, never the crossing sum.
- Updates at the ends: boundary conditions change on one side only.
- A run split by an update: the children's maxima still remember the leftover pieces.
