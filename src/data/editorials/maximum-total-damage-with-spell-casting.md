Given a multiset of spell damages, casting damage `x` blocks every spell with damage `x-2`, `x-1`, `x+1` or `x+2`, and each copy can be cast once. Maximize the total. With `n <= 10^5` and values up to `10^9`, a DP indexed by damage value is out of reach - the table would be a billion wide - and a greedy that takes the largest available spell can be beaten: in `[7,1,6,6]` taking 7 then 1 gives 8, while `6 + 6 + 1 = 13` is optimal. The trap in writing the recurrence is skipping only the next index instead of the whole conflict window.

## The key observation

After sorting, all copies of the same damage act as one group: copies of `x` conflict with exactly the same spells as each other, so if a solution casts any copy of `x`, adding the remaining copies costs nothing in conflicts and gains `x` each - an optimal solution casts all of them or none. Group the array, give value `x` the weight `x * count[x]`, and the remaining decision is which distinct values to take, where taking `x` forbids `x ± 1` and `x ± 2`.

## Approach

Sort `power`, build a frequency map, and for each index `i` precompute `nxt[i]` = the first index whose value is at least `power[i] + 3` (binary search; `+3` because `x+1` and `x+2` are forbidden but `x+3` is not). Then run a memoized search from group starts.

```text
sort power
cnt = frequency map
for i in 0 .. n-1:
    nxt[i] = lower_bound(power, power[i] + 3)

memo = {}
dfs(i):
    if i >= n: return 0
    if i in memo: return memo[i]
    x = power[i]
    skip = dfs(i + cnt[x])
    take = x * cnt[x] + dfs(nxt[i])
    memo[i] = max(skip, take)
    return memo[i]

return dfs(0)
```

The invariant is `dfs(i)` = the best damage obtainable from spells at indices `i..n-1`, where `i` starts a group. Every solution either casts nothing of value `x` - then all copies are skipped, giving `dfs(i + cnt[x])` - or casts `x`, in which case casting all copies is optimal and the next usable spell is at `nxt[i]`. These two cases are exhaustive and disjoint, so the maximum is exact by induction on the number of groups. Both recursive calls land on group starts, so there are at most `n` memo states.

## Complexity

- **Time:** `O(n log n)` - sorting plus `n` binary searches, then `O(n)` memoized work.
- **Space:** `O(n)` for the arrays, map and memo.

## Edge cases

- All values equal: one group, answer `x * n`.
- Values spaced at least 3 apart: every spell is compatible, answer is the full sum.
- A run like `[1, 2, 3]`: all three values conflict pairwise, so the DP picks the best single group.
- The sum can reach `10^5 * 10^9 = 10^14`, which needs 64-bit arithmetic (Java returns `long`).
- Single spell: taken.
- `nxt[i]` can be `n`, which the `i >= n` base case handles.
