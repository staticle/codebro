We have a binary `nums1`, an arbitrary `nums2`, and three query types: flip a range of `nums1`, add `p * nums1[i]` to every `nums2[i]`, or report `sum(nums2)`. There can be 10^5 queries, so applying type 2 element-wise is `O(n)` per query and the naive simulation is `O(nq)` - the trap.

## The key observation

`nums2` is only ever read through its total sum. Type 2 adds `p` for each index where `nums1[i]` is 1, i.e. `p * ones(nums1)`, so we only need the running total and the number of ones in `nums1`. Range flips of a binary array with a fast ones-count are exactly what a lazy segment tree provides: each node stores its count of ones and a pending-flip flag.

## Approach

- Build a segment tree over `nums1`; a node's value is the number of ones in its range.
- Type 1 `[1, l, r]`: range flip. On a fully covered node the new count is `length - count`, and the lazy flag is toggled.
- Type 2 `[2, p, 0]`: `total += p * root.count`.
- Type 3: append `total` to the answer.
- `total` starts as `sum(nums2)`.

```text
total = sum(nums2)
build tree over nums1 (count of ones)

flip(node, l, r):
    if node range inside [l, r]:
        node.count = node.length - node.count
        node.lazy ^= 1
        return
    push node.lazy to children
    recurse into overlapping children
    node.count = left.count + right.count

for q in queries:
    if q[0] == 1: flip(root, q[1], q[2])
    elif q[0] == 2: total += q[1] * root.count
    else: ans.push(total)
```

The invariant is that each node's `count` equals the number of ones in its range after every completed operation, and `lazy` records a flip applied to the node but not yet pushed to its children. Flipping a fully covered node is exact because every bit in the range changes, so the count becomes its complement; partial coverage pushes pending flips first so children are up to date, then recomputes from them. Since type 2 only needs the global ones count, `root.count`, the total of `nums2` stays correct without touching individual elements.

## Complexity

- **Time:** `O(n)` to build, `O(log n)` per type 1, `O(1)` per type 2 and 3: `O(n + q log n)` overall.
- **Space:** `O(n)` for the tree.

## Edge cases

- `p = 0`: type 2 changes nothing.
- No type 3 queries: return an empty list.
- Flipping the same range twice restores the original counts.
- `l = r`: a single-element flip.
- Large values: `nums2` sums and `p * ones` need 64-bit integers.
- All zeros in `nums1`: type 2 never changes the total.
