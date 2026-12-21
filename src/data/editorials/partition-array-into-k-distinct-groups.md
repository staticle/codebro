Decide whether an array `nums` (length up to `10^5`) can be partitioned into groups of exactly `k` elements each, where every group holds `k` pairwise-distinct values and each element is used exactly once. The naive trap is to search for an actual assignment - backtracking over groupings is exponential, and even a greedy that builds groups one at a time has to reason about which values can still coexist. The problem only asks for a yes/no answer, and the counting condition that decides it is almost trivially checkable.

## The key observation

If the partition exists, then `n` must be divisible by `k`; write `m = n / k` for the number of groups. Each group contains each value at most once (its elements are distinct), so a value that appears `c` times occupies `c` different groups and therefore needs `c <= m`. That necessary condition turns out to be sufficient too.

## Approach

- If `n % k != 0`, return `false`.
- Let `m = n / k`. Count the multiplicity of every value.
- Return whether every multiplicity is at most `m`.

```text
if n % k != 0: return false
m = n / k
cnt = multiplicity of each value in nums
return max(cnt.values()) <= m
```

Necessity is the argument above. For sufficiency, build the partition greedily: process values in any order and place each copy into a group that does not already contain that value and currently holds fewer than `k` elements. When placing the `j`-th copy of a value (and `j <=` its multiplicity `<= m`), that value already sits in exactly `j - 1 < m` groups, so an eligible group exists; and since fewer than `n` elements have been placed, at least one group still has room, so an eligible group with room exists. When all elements are placed, every group holds at most `k` elements and the totals force every group to hold exactly `k`. Hence the counting check is exactly equivalent to partitionability.

## Complexity

- **Time:** `O(n)` for the counting pass (or `O(n + max)` with a direct array index, as the Java/C++ references do with `nums[i] <= 10^5`).
- **Space:** `O(n)` for the counter, `O(max)` with a fixed array.

## Edge cases

- `k = 1`: every group is a singleton; distinctness is automatic, and the answer is always `true` since `n % 1 = 0` and every multiplicity is at most `n`.
- `k = n`: one group must hold all elements pairwise-distinct; the check reduces to "all values distinct".
- `n % k != 0`: immediate `false`, e.g. `[1, 5, 2, 3]` with `k = 3`.
- A value with multiplicity exactly `m`: allowed, it fills one slot in every group.
- A value with multiplicity `m + 1`: the only failure mode once divisibility holds.