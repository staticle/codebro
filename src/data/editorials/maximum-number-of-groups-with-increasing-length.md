You have `n` numbers, number `i` usable at most `usageLimits[i]` times in total, and you must build groups that each contain distinct numbers and whose lengths strictly increase. Return the maximum number of groups. With `n` up to `10^5` and limits up to `10^9`, totals reach `10^14` - use 64-bit arithmetic. The naive traps are a DP over group sizes, or a binary search for `k` whose feasibility check is only "total slots >= 1 + 2 + ... + k" - necessary, but not sufficient. For `usageLimits = [1, 1, 4]` the total is exactly `1 + 2 + 3`, yet three groups are impossible: the number with limit 4 would have to appear 4 times across only 3 groups, and a number can appear at most once per group.

## The key observation

Any `k` valid groups can be shrunk to sizes exactly `1, 2, ..., k` (drop extra members), so `k` groups exist iff groups of those sizes exist. Sort the limits and sweep, keeping a running prefix total `S`. The `j`-th group needs `1 + ... + j` slots and at least `j` distinct numbers, so it can only be formed once the prefix can pay for it: the sweep forms group `j` at the first index where `S >= 1 + ... + j`. Earliest index is optimal because later groups need capacity that only grows.

## Approach

Maintain `k` = groups formed and `s` = surplus = `S - k(k+1)/2`.

```text
maxIncreasingGroups(usageLimits):
    sort usageLimits ascending
    k = 0
    s = 0
    for x in usageLimits:
        s = s + x
        if s > k:
            k = k + 1
            s = s - k
    return k
```

`if` (not `while`) is deliberate: one new number can create at most one new group, since group `j` needs `j` distinct numbers. The check `s > k` after adding `x` is exactly `S >= (k+1)(k+2)/2` - the prefix can now pay for the next triangular number - and then `s -= k` restores `s = S - k(k+1)/2` with the new `k`.

The invariant is that after the first `i` limits, `s = S_i - k(k+1)/2` and groups `1 .. k` can be staffed: `k` increments track the longest chain of indices `i_1 < ... < i_k` with `S_{i_j} >= 1 + ... + j`, the feasibility condition for `k` groups, and the sweep takes the earliest index for each `j`, which maximizes the room left for later groups. If `s + x >= k + 1`, the next group's `k + 1` slots are covered and there are at least `k + 1` numbers, so group `k + 1` is staffed; otherwise `k` stays and the check is retried at the next number. The final `k` is the maximum number of groups.

## Complexity

- **Time:** `O(n log n)` - dominated by the sort; the sweep is linear.
- **Space:** `O(1)` beyond the sort (or `O(n)` if the sort copies).

## Edge cases

- `usageLimits = [1]`: one group of size 1 - answer 1.
- `[1, 1]`: answer 1; two groups would need 3 slots.
- `[1, 2, 5]`: answer 3.
- `[100]`: answer 1 - one number can only ever form one group.
- Many limits of 1: the answer is the largest `k` with `k(k+1)/2 <= n`.
- 64-bit sums: `10^5 * 10^9 = 10^14` overflows a 32-bit int.
- The Python reference fuses the recurrence: it adds the leftover into the next limit and subtracts `k` in place, which is the same `s` accounting.
