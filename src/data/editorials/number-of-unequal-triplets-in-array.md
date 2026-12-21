Count index triples `i < j < k` whose values are pairwise distinct. The array has at most 100 elements, so there are fewer than 162,000 triples - the plain triple loop is not just acceptable, it is the reference solution. The trap here is overthinking: a sliding window or a frequency formula can easily count ordered selections, or miss duplicates that are not adjacent. The check must compare all three values.

## Approach

- Let `n = len(nums)` and `ans = 0`.
- Enumerate `i < j < k` with three nested loops.
- Increment `ans` when `nums[i] != nums[j]`, `nums[j] != nums[k]`, and `nums[i] != nums[k]`.

```text
ans = 0
for i in 0..n-1:
    for j in i+1..n-1:
        for k in j+1..n-1:
            if nums[i] != nums[j] and nums[j] != nums[k] and nums[i] != nums[k]:
                ans += 1
return ans
```

The loops enumerate every triple of indices with `i < j < k` exactly once - fix `i`, then a greater `j`, then a greater `k` - and there are no other index triples. The guard is precisely the definition of pairwise distinct values, so a triple is counted if and only if it satisfies the problem. Because counting is per index triple, equal values at different positions are still treated as different elements, as required.

## Complexity

- **Time:** `O(n^3)` - about 162,000 iterations at `n = 100`.
- **Space:** `O(1)`.

## Edge cases

- All values equal: no triple passes, answer `0`.
- All values distinct: every triple passes, answer `C(n, 3)`.
- `n = 3`: exactly one triple is tested.
- Duplicates need not be adjacent; comparing all three pairs catches them anywhere.
- `i < j < k` is about positions, not values: a permutation of a valid triple is not counted again.
- A value can appear twice or three times; the pairwise check handles both.
