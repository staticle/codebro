Starting from an all-zero array, one operation increments every element of any contiguous subarray by one; find the minimum number of operations that builds `target`. The naive trap is simulating layer by layer - finding the positions at each height and painting segments - which costs `O(n * max target)`, far too slow for `10^5` elements of height `10^5`. The right abstraction is the difference between adjacent heights: every rise forces new operations, every drop can only end operations that already exist.

## The key observation

Picture the target as a skyline of horizontal one-unit layers. A layer is a maximal contiguous run of positions at least as tall as that layer - exactly one operation. Layers that start above a shorter left neighbour are new operations; where the skyline drops, layers end and cannot be reused to the right, since an operation is contiguous. So the operation count is the number of layer starts: `target[0]` layers begin at index `0` (against an imaginary height `0` outside the array), plus `target[i] - target[i-1]` new layers wherever the height rises.

## Approach

1. Start `ops = target[0]`.
2. For each `i` from `1` to `n - 1`, if `target[i] > target[i-1]`, add the difference.
3. Return `ops`.

```text
ops = target[0]
for i from 1 to n - 1:
    if target[i] > target[i-1]:
        ops += target[i] - target[i-1]
return ops
```

For the lower bound, look at the difference array: one operation on `[l, r]` adds `+1` at `l` and `-1` at `r + 1`. The target's difference array has positive entries `target[0]` at index `0` and `target[i] - target[i-1]` wherever the height rises, and each operation contributes exactly one `+1` entry, so at least their sum operations are needed.

For the upper bound, the layer construction attains it: at every rise start exactly that many new operations, run each until the next position where the height falls below that layer, and end it there. Every position `i` is covered by exactly `target[i]` active layers, so the operations are valid subarrays that build the target using exactly the lower-bound count.

## Complexity

- **Time:** `O(n)` - one pass over adjacent pairs.
- **Space:** `O(1)` - a single accumulator.

## Edge cases

- Single element `[5]`: `5` operations, all on `[0, 0]`.
- Increasing `[1,2,3]`: `3`.
- Decreasing `[3,2,1]`: `3` - the initial layers are simply ended one by one.
- Plateaus `[3,1,1,2]`: `3 + 0 + 0 + 1 = 4`.
- Large answer: the statement guarantees it fits in 32 bits, but accumulate in a wide integer to be safe.
