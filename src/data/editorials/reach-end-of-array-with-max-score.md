Start at index `0`, finish at index `n - 1`, jumping only forward; a jump from `i` to `j` scores `(j - i) * nums[i]`. All values are positive and `n` can be `10^5`, so the `O(n^2)` DP over every pair of indices is the naive trap. The useful structure is that a jump is best made from the largest value seen so far.

## The key observation

A jump from `i` to `j` pays `nums[i]` once for every step it covers. The path therefore partitions the steps `0->1, 1->2, ..., (n-2)->(n-1)` into segments, each charged the value at its start. For step `t`, the charging index is some `i <= t`, so the contribution is at most `max(nums[0..t])`, giving the upper bound `sum over t = 0..n-2 of prefixMax(t)`. It is achievable: always jump from the current prefix maximum to the next index that beats it (and finally to `n - 1`), so each step is charged exactly the prefix maximum at that step.

## Approach

One pass keeps the running maximum and adds it for every index except the last.

```text
findMaximumScore(nums):
    ans = 0; mx = 0
    for x in nums[0 .. n-2]:
        mx = max(mx, x)
        ans += mx
    return ans
```

The score of any path equals the sum, over steps, of the value at the start of the segment covering that step. For step `t` that start is at most `t`, so its value never exceeds `prefixMax(t)` - this proves the upper bound. The jump-at-record-positions strategy realizes the bound: between two consecutive record indices the segment start is the record value, which is exactly the prefix maximum of every step it covers, and the last jump reaches the end. Hence the greedy sum is optimal. Note that the value at the last index is never charged, since no jump starts there.

## Complexity

- **Time:** `O(n)` - a single scan.
- **Space:** `O(1)`.

## Edge cases

- `n = 1`: the loop is empty and the answer is `0`, already at the end.
- Strictly increasing `[1, 2, 3]`: `1 + 2 = 3`, beating a direct jump `0 -> 2` worth `2`.
- Non-increasing `[5, 1, 1]`: `5 + 5 = 10`, one jump of length 2 from the start.
- All values equal to `v`: `(n - 1) * v`.
- Many equal maxima: any of them can serve as the jump start, and the total is unchanged because the segment value is the same.
- The maximum total is around `10^5 * 10^5 = 10^10`, so accumulate in 64-bit integers.
