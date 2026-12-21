Decide whether `nums` can be split into `k` non-empty subsets with equal sums. The constraint that matters is `nums.length <= 16`: exponential search is intended, but only with pruning. The naive trap is generating all subset partitions or permutations of `nums` and testing each, or checking only `sum % k == 0` and assuming divisibility is enough: `[2,2,2,2,2,2]` with `k = 4` is divisible (target `3`) yet no subset sums to `3`.

## Approach

The reference solution assigns elements to buckets with a backtracking DFS over elements.

1. Compute `sum(nums) / k`; if the remainder is nonzero, return `false` immediately.
2. Sort `nums` descending so large elements are placed first, which makes conflicts surface early and prunes more branches.
3. Keep an array `cur` of the `k` bucket sums, all starting at `0`.
4. `dfs(i)` places `nums[i]`: if `i == len(nums)`, every element is placed, so return `true`.
5. Try each bucket `j`. Skip `j > 0` when `cur[j] == cur[j-1]`: buckets with equal sums are interchangeable, so trying one of them suffices.
6. Add `nums[i]` to `cur[j]`; if the result does not exceed the target and `dfs(i+1)` succeeds, return `true`. Otherwise undo the addition and continue.

```text
if sum(nums) % k != 0: return false
s = sum(nums) / k
sort nums descending
cur = [0] * k
dfs(i):
    if i == len(nums): return true
    for j in 0..k-1:
        if j > 0 and cur[j] == cur[j-1]: continue
        cur[j] += nums[i]
        if cur[j] <= s and dfs(i+1): return true
        cur[j] -= nums[i]
    return false
return dfs(0)
```

The DFS explores every assignment of elements to buckets up to renaming of buckets, which is exactly the set of distinct partitions into `k` labeled groups. The symmetry skip discards only assignments that are permutations of already-tried ones, and the cap discards only assignments where a bucket already exceeds `s` and can never recover. So a valid partition exists iff some leaf is reached with all elements placed. And any placement within the cap is automatically a solution: the total is `k * s`, each of the `k` buckets is at most `s`, so all must equal `s` exactly.

## Complexity

- **Time:** $O(k^n)$ worst case, since each of `n` elements tries up to `k` buckets; sorting and pruning cut this drastically in practice.
- **Space:** $O(n + k)$ for the recursion depth and the bucket array (beyond the input).

## Edge cases

- `k = 1`: always `true` - one subset is the whole array.
- Sum not divisible by `k`: returns `false` before any search.
- An element larger than the target `s`: the cap rejects every placement, so `false`.
- `k = n`: possible only when all elements are equal.
- Duplicate values: the equal-bucket skip handles them efficiently.
