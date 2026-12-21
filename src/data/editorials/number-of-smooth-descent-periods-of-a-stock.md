Count the contiguous periods of days where each price is exactly one lower than the day before - a single day is a smooth descent period by definition. With `n` up to `10^5`, the naive trap is enumerating every subarray and checking it, which is `O(n^3)` done literally and still `O(n^2)` with an incremental check - up to `10^{10}` operations. The reference solution instead groups consecutive days into maximal runs and counts each run in one shot.

## The key observation

Call a position a "step" when `prices[j-1] - prices[j] == 1`. A period is smooth exactly when every adjacent pair inside it is a step. So split the array at positions that are not steps: within a maximal run of `cnt` days, every contiguous subarray is smooth, and no smooth period can cross a run boundary (the boundary pair fails). A run of `cnt` days therefore contributes `cnt * (cnt + 1) / 2` periods - the number of subarrays.

## Approach

- Start at `i = 0`.
- Extend `j` from `i + 1` while `j < n` and `prices[j-1] - prices[j] == 1`.
- The run `[i, j)` has length `cnt = j - i`; add `cnt * (cnt + 1) / 2` to the answer.
- Continue from `i = j` until the array is exhausted.

```text
ans = 0
i = 0
while i < n:
    j = i + 1
    while j < n and prices[j - 1] - prices[j] == 1:
        j += 1
    cnt = j - i
    ans += cnt * (cnt + 1) / 2
    i = j
return ans
```

The runs partition the array: each index belongs to exactly one run, and consecutive runs are separated by a pair whose difference is not 1. A smooth period is a set of contiguous days all of whose internal adjacent differences are 1, so it cannot contain a separator and lies entirely inside one run. Conversely every subarray of a run satisfies the rule at every adjacent pair, and its first day is exempt anyway. Counting subarrays per run as `cnt * (cnt + 1) / 2` and summing over disjoint runs therefore counts each smooth period exactly once.

## Complexity

- **Time:** `O(n)` - each index is visited once by the outer start and once by the inner extension.
- **Space:** `O(1)` - two indices and an accumulator.

## Edge cases

- A single day: one run of length 1, answer `1`.
- A drop of more than one, like `[8, 6]`: not a step, so two runs of length 1, answer `2`.
- Equal prices: not a step either, so they split runs.
- Strictly increasing prices: every run has length 1, answer `n`.
- Fully descending by 1, `[n, n-1, ..., 1]`: one run, answer `n(n+1)/2`, which is about `5 * 10^9` for `n = 10^5` - accumulate in 64 bits (the Java reference returns `long`).
