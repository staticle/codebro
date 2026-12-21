Partition an array into subsequences so that each group's maximum minus minimum is at most `k`, minimizing the number of groups. With `n` up to `10^5`, the naive trap is dynamic programming over subsets or trying to respect the original order - but a subsequence is just any subset with the original order inherited, and since every element belongs to exactly one group, any assignment of elements to groups is realizable as subsequences. Only the values matter.

## The key observation

Sort the array. Then the task is to cover the sorted values with the fewest groups whose span is at most `k`. In sorted order, a group is a set of values all lying in some window of width `k`, and taking the smallest uncovered value `a`, every value in `[a, a + k]` can share its group. There is no reason to leave any of them for a later group.

## Approach

- Sort `nums`.
- Start the first group at the smallest value: `ans = 1`, `a = nums[0]`.
- Scan the remaining values `b`: if `b - a > k`, the current group cannot hold `b`, so open a new group with `a = b` and `ans += 1`.
- Return `ans`.

```text
nums.sort()
ans = 1
a = nums[0]
for b in nums:
    if b - a > k:
        a = b
        ans += 1
return ans
```

Why greedy is optimal: consider any valid partition and the group containing the smallest value `a`. It can only contain values at most `a + k`, so every value in `[a, a + k]` could be moved into it without breaking the span constraint, and moving them out of their old groups cannot make those groups worse. Thus some optimal solution takes the whole maximal window starting at `a`, which is exactly what the greedy does; the same exchange argument repeats on the remaining suffix. Each greedy group is a contiguous block of the sorted array; read in the original array order, each block is a subsequence, and the blocks partition all elements.

## Complexity

- **Time:** `O(n log n)` - sorting dominates; the scan is linear.
- **Space:** `O(1)` extra beyond the sort.

## Edge cases

- `k = 0`: every group must be constant, so the answer is the number of distinct values.
- `k` at least the total range: one group, answer `1`.
- All values equal: one group regardless of `k`.
- `n = 1`: answer `1`, handled by initialization.
- Duplicates: sorted adjacent, they never force a new group by themselves.
- A value exactly `a + k` away stays in the group (`> k` is the split condition, not `>= k`).
