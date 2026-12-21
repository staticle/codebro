A complete binary tree with `2^n - 1` nodes is numbered heap-style: the root is `1`, and node `v` has children `2v` and `2v + 1`. For each query `(a, b)` you temporarily add the edge `a-b` and must report the length of the resulting cycle, then undo it. With `n <= 30` and up to `10^5` queries, building the tree or searching paths per query is wasteful; the numbering itself encodes the structure.

## The key observation

The tree is connected and acyclic, so adding one edge creates exactly one cycle: the unique tree path from `a` to `b` plus the new edge. Its length is therefore `distance(a, b) + 1`, where distance counts tree edges. In this numbering the parent of `v` is `v >> 1`, so climbing toward the root is just a right shift, and the depth of `v` is `floor(log2 v)`.

## Approach

For each query, climb the larger of the two values until they meet:

1. Start the length counter at `1` (the added edge).
2. While `a != b`: shift the larger one right by one bit and increment the counter.
3. Append the counter.

```text
ans = []
for (a, b) in queries:
    t = 1
    while a != b:
        if a > b:
            a >>= 1
        else:
            b >>= 1
        t += 1
    ans.append(t)
return ans
```

Shifting the larger value always moves one step toward the lowest common ancestor. If the depths differ, the larger value is the deeper node and must climb. If the depths are equal but the values differ, neither is an ancestor of the other, the LCA is strictly above both, and climbing either one is a step on its path to the LCA - so no step is ever wasted. Each shift consumes exactly one edge of the unique path, and the loop ends when both pointers meet at the LCA. Hence `t` counts the path edges plus one for the added edge, which is exactly the cycle length. Since the tree had no other cycle, this is the only one created.

## Complexity

- **Time:** `O(m * n)` worst case - at most `2n` shifts per query, `O(log(max value))` each in practice.
- **Space:** `O(1)` extra beyond the output array.

## Edge cases

- Ancestor pairs: the cycle length is the depth difference plus one.
- Parent and child, e.g. `(1, 2)`: the query example returns `2` - one tree edge plus the new edge.
- Siblings, e.g. `(2, 3)`: both climb once to `1`, giving `3`.
- `a` and `b` at the same depth in different subtrees: they climb to their LCA together.
- Node values reach `2^30 - 1`, so fixed-width languages should use 64-bit integers for safety.
- Each query is independent - the added edge is removed before the next one.
- `n = 2` (three nodes) still works: the tree shape is only used through the parent relation.
