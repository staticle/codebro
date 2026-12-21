Each operation picks `x` no larger than the smallest positive element and subtracts it from every positive element. Minimize the number of operations. The naive trap is simulation: values up to 100 look harmless, but simulation hides the structure - the answer never depends on how often a value occurs, only on which values occur.

## The key observation

Let `m` be the smallest positive element. Any valid `x` satisfies `x <= m`, so after the operation every positive `v` becomes `v - x >= 0`, and `v - x = 0` only for `v = x`. Since `x <= m`, at most one distinct value - the current minimum - can vanish per operation, and all of its copies vanish together. So at least `d` operations are needed for `d` distinct positive values. Choosing `x = m` every time achieves exactly `d`: each operation removes the current minimum and nothing else.

## Approach

- Count distinct positive values with a `boolean[101]` array, starting with `seen[0] = true`.
- Walk `nums` once, incrementing the answer when a value is seen for the first time.

```text
seen = boolean[101], seen[0] = true
ans = 0
for x in nums:
    if not seen[x]:
        seen[x] = true
        ans += 1
return ans
```

The array bound is safe because the constraints guarantee `0 <= nums[i] <= 100`. The invariant is that `ans` equals the number of distinct positive values among the elements processed so far: a value is counted exactly when it first appears, and zeros are never counted because `seen[0]` starts true. The Python reference is the same idea in one line: `len({x for x in nums if x})`.

## Complexity

- **Time:** `O(n)` - one pass, constant work per element.
- **Space:** `O(1)` - 101 booleans.

## Edge cases

- All zeros: `0` operations.
- `[0]`: `0`.
- Duplicates, `[1, 5, 0, 3, 5]`: three distinct positives, so `3`.
- Many copies of the minimum: removed in a single operation.
- Values up to `100`: still inside the array.
