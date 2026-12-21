Two arrays of length `n`; a swap exchanges `nums1[i]` and `nums2[i]`. Make `nums1[n-1]` the maximum of `nums1` and `nums2[n-1]` the maximum of `nums2`, minimizing swaps, or return `-1`. The only way to change anything is swapping an index between the arrays, and the last index is special because it also decides the target maximum. The trap is greedily fixing each index against the current last elements without first deciding which orientation of the final pair should win - a choice that can flip the answer.

## The key observation

Fix the values `x, y` that end up at the last index. Then for every `i < n-1`, the conditions are local: `nums1[i] <= x` and `nums2[i] <= y`. If the current orientation already satisfies that, do nothing; if only the swapped orientation does, swapping is forced and costs one; if neither does, the target is impossible. Indices are independent, so the cost for a fixed `(x, y)` is just the number of forced swaps.

## Approach

There are only two possible last pairs: unchanged `(nums1[n-1], nums2[n-1])`, or swapped at a cost of one extra operation. Evaluate both with the same helper.

```text
f(x, y):
    cnt = 0
    for i = 0 .. n-2:
        a, b = nums1[i], nums2[i]
        if a <= x and b <= y:
            continue
        if a <= y and b <= x:
            cnt += 1
        else:
            return -1
    return cnt

a = f(nums1[n-1], nums2[n-1])
b = f(nums2[n-1], nums1[n-1])
return -1 if a + b == -2 else min(a, b + 1)
```

The `a + b == -2` check means both orientations failed. Note that per index the feasibility condition is the same disjunction in both orientations - only the cost differs (0 versus 1) - so `a` and `b` are `-1` together or valid together; the expression never mixes a failed case with a successful one.

For a fixed target, the count is minimal because each index either needs no swap or exactly one forced swap, and no swap can help another index. Trying both orientations covers every possible final configuration, and the second adds the one swap at index `n-1`; the minimum is optimal.

## Complexity

- **Time:** `O(n)` - two linear passes.
- **Space:** `O(1)`.

## Edge cases

- `n = 1`: both passes are empty and cost `0`, so the answer is `0`.
- Both orientations impossible: `-1`.
- Ties: `<=` allows an element equal to the target maximum.
- Already valid in both orientations: returns `0`.
- Swapping the last index can enable cases the unchanged orientation cannot, which is exactly why both are evaluated.
