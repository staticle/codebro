Given `nums`, a `key` and a radius `k`, return every index `i` for which some index `j` satisfies `|i - j| <= k` and `nums[j] == key`, sorted increasingly. The array has at most 1000 entries, which is the important constraint: a direct quadratic check is at most a million comparisons. The naive traps here are off-by-one and completeness - checking only the nearest occurrence of `key` instead of any occurrence, forgetting that `j == i` is allowed (so a key at `i` makes `i` itself k-distant), or using `i - j <= k` without the absolute value and missing keys to the right.

## The key observation

The definition is already an executable predicate: `i` qualifies exactly when the window `[i - k, i + k]` contains an index holding `key`. No preprocessing or clever data structure is needed at this size - just evaluate the predicate for each index.

## Approach

- For each index `i` from `0` to `n - 1`, scan every index `j` from `0` to `n - 1`.
- If `abs(i - j) <= k` and `nums[j] == key`, append `i` to the answer and stop scanning for this `i` (one witness is enough).
- Return the answer.

```text
ans = []
n = len(nums)
for i in 0 .. n-1:
    for j in 0 .. n-1:
        if abs(i - j) <= k and nums[j] == key:
            ans.push(i)
            break
return ans
```

An index is appended only when a witness `j` was actually found, so `ans` contains exactly the k-distant indices. The outer loop runs in increasing order and each `i` is appended at most once (the inner loop breaks), so the result is sorted and duplicate-free as required. The predicate itself is symmetric in `i` and `j`, and `j == i` is included by `abs(i - j) == 0 <= k`, matching the case where `nums[i]` is itself the key.

The same predicate can be evaluated in linear time by sweeping a window around the occurrences of `key` (for instance, marking `[j - k, j + k]` for every key index), but with `n <= 1000` the direct scan is simpler and comfortably within limits.

## Complexity

- **Time:** `O(n^2)` in the worst case - for each of the `n` indices the inner scan may inspect all `n` entries. With `n <= 1000` that is at most 10^6 checks.
- **Space:** `O(1)` beyond the output list.

## Edge cases

- `k >= n`: every index is within `k` of some key occurrence, so all indices are returned (the key is guaranteed to be present).
- All elements equal `key`: every index is returned, since `j == i` always works.
- `key` only at one endpoint `p`: the answer is the contiguous range `[max(0, p - k), min(n - 1, p + k)]`.
- `k = 1`: only immediate neighbors of a key occurrence qualify.
- Multiple key occurrences: overlapping windows simply produce each index once.
