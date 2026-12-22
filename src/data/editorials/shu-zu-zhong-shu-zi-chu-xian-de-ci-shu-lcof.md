Every integer in `nums` appears exactly twice except two values that appear once; return those two in `O(n)` time and `O(1)` extra space (order does not matter). A hash map solves it in one pass but spends `O(n)` space, and sorting costs `O(n log n)` - both violate the stated bounds. The reference uses the bit-level structure of XOR instead.

## The key observation

XOR-ing the whole array cancels every duplicated value (`x ^ x = 0`, and 0 is the identity), leaving `xs = a ^ b` for the two singletons. Since `a != b`, `xs` is nonzero, and its lowest set bit `lb = xs & -xs` is a bit where `a` and `b` differ. That bit splits the array into two groups - numbers with the bit set and numbers without - with `a` in one group and `b` in the other. XOR-ing each group separately cancels the pairs and leaves one singleton per group.

## Approach

Two passes: accumulate the total XOR, extract the lowbit, then XOR the elements that have that bit into `a`. The second singleton is recovered from `b = xs ^ a` instead of a third pass.

```text
xs = 0
for x in nums: xs ^= x
lb = xs & -xs
a = 0
for x in nums:
    if x & lb: a ^= x
b = xs ^ a
return [a, b]
```

The `x & lb` test only checks one bit, so every number - including negatives in two's complement - falls deterministically into one group. Within each group all values except the singleton appear in pairs and cancel, so the group XOR is exactly that singleton; `b = xs ^ a = (a ^ b) ^ a` then yields the other. No ordering assumption is made, which is why the result may be returned either way round.

## Complexity

- **Time:** `O(n)` - two linear passes.
- **Space:** `O(1)` - two accumulators and a bit mask.

## Edge cases

- One singleton is 0: `0` has no bits set, so it lands in the unset group and `a` or `b` is 0 - still correct.
- Two elements: they are the answer.
- Negative values: `&` and `-x` behave correctly in two's complement; no absolute values are involved.
- Duplicates in any order: XOR is commutative, positions are irrelevant.
- Output order is arbitrary - judges accept either `[a, b]` or `[b, a]`.
- `xs` is guaranteed nonzero because the two singletons are distinct.
