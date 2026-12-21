Given a multiset of integers, decide whether it can be partitioned into groups of exactly `k` consecutive values, with every element used exactly once. Duplicates are allowed and values reach `10^9`, so the only feasible data structure is a hash map. The naive traps are trying to match groups from arbitrary elements, or backtracking over all groupings; both miss the fact that the smallest remaining value has no choice about which group it belongs to, which makes a greedy pass exact.

## The key observation

If the array can be split at all, the count must be divisible by `k`. Otherwise, take the smallest value `x` that still has copies left. In any valid partition, each copy of `x` belongs to some group `x, x+1, ..., x+k-1`, because `x` can be the smallest element of its group and nothing smaller remains to be the start of that group. So consuming one copy of each of those `k` values is forced, and repeating this decision never loses a solution.

## Approach

- Return false if `len(nums)` is not divisible by `k`.
- Count every value in a hash map.
- Iterate the values in sorted order.
- When `x` still has copies, consume one copy of each of `x, x+1, ..., x+k-1`; if any is missing, return false.
- If the loop finishes, return true.

```text
if len(nums) % k != 0: return false
cnt = frequency map of nums
for x in sorted(nums):
    if cnt[x] > 0:
        for y in x .. x + k - 1:
            if cnt[y] == 0: return false
            cnt[y] -= 1
return true
```

The invariant is that after processing each value in sorted order, the remaining multiset is the original one minus a set of valid groups, so it is still partitionable if the original was. Each greedy step consumes a group that any solution must contain, so success or failure is preserved. If the inner loop ever finds a missing value, no partition exists, because the group containing `x` would have to be exactly the one that just failed. When the scan completes, every count is zero and the multiset has been fully decomposed.

Note that iterating `sorted(nums)` rather than the sorted unique values is fine: a value whose count is zero is skipped, and each positive count triggers exactly one group.

## Complexity

- **Time:** `O(n log n)` for sorting plus `O(n)` total work in the consumption loops, since each element is decremented once across all groups.
- **Space:** `O(n)` for the frequency map.

## Edge cases

- `k = 1`: every array is partitionable (the length is always divisible by 1), and the loop consumes each value individually.
- `k = n`: the array must be exactly `n` distinct consecutive values.
- Length not divisible by `k`: rejected before any counting.
- Repeated values, as in `[1,2,3,3,4,4,5,6]`, are matched across overlapping groups.
- Values up to `10^9` make array-indexed counting impossible; the hash map handles them.
- A gap in the sequence is detected when the inner loop asks for a missing value.
