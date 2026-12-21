Given up to 10^5 distinct values and a threshold of at most 2 * 10^5, two indices are adjacent when `lcm(nums[i], nums[j]) <= threshold`; count the connected components. Comparing every pair - even with an O(log) gcd - costs O(n^2) and is the trap. Two facts shrink the problem: `lcm(a, b)` is at least `max(a, b)`, so any value above the threshold is isolated; and `lcm(a, b) <= threshold` exactly when a and b have some common multiple at most the threshold.

## The key observation

Union values rather than indices. Build a DSU over the integer values `0..threshold`. For every value `v` that appears in `nums` and is at most the threshold, union `v` with every multiple of `v` up to the threshold. If two values share a multiple `m <= threshold`, then `lcm(a, b) <= m`, so they really are adjacent; conversely, when `lcm(a, b) <= threshold`, the lcm itself is a multiple of both, so they get merged. Chains of shared multiples only merge values that are connected through actual lcm edges, so DSU components on `nums` are exactly graph components.

## Approach

- Create a DSU with `threshold + 1` elements.
- For each `num` in `nums`, walk `j = num, 2 * num, ...` up to `threshold` and union `num` with `j`. Values above the threshold do nothing.
- Count distinct representatives: `find(num)` for `num <= threshold`, and `num` itself for `num > threshold` (isolated).
- Return that count.

```text
dsu = DSU(threshold + 1)
for num in nums:
    for m = num; m <= threshold; m += num:
        union(num, m)

roots = empty set
for num in nums:
    if num > threshold: roots.add(num)
    else: roots.add(find(num))
return size(roots)
```

The invariant is that after the loops, two values from `nums` have the same DSU root exactly when they lie in the same component of the lcm graph. The argument above gives both directions of that equivalence, and every value above the threshold stays a singleton, matching the fact that no lcm involving it can be small enough. Counting distinct roots therefore counts components, and no edge between two different roots can exist.

## Complexity

- **Time:** `O(threshold log threshold)` - the total number of union operations is `sum(threshold / v)` over the values, bounded by the threshold times a harmonic series; DSU operations are near-constant.
- **Space:** `O(threshold)` for the DSU.

## Edge cases

- A single value: one component.
- Every value above the threshold: the answer is `n`, all isolated.
- `threshold` equal to a value: it unions with itself, and with any smaller value that divides it.
- Values that divide each other, such as 2 and 4: they share the multiple 4 when `4 <= threshold`.
- Two values whose lcm exceeds the threshold can never share a smaller common multiple, since every common multiple is a multiple of the lcm.
