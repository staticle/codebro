Decide whether two subarrays of length 2, starting at different indices, have equal sums. The array has at most 1000 entries with values up to 10^9, so there are only n-1 candidate subarrays - the entire search space - and the question reduces to whether two of their sums collide. Comparing every pair is `O(n^2)`; a set makes it linear.

## The key observation

A length-2 subarray is determined by its start index, and the subarray starting at `i-1` has sum `nums[i-1] + nums[i]`. Because the index advances by one, every length-2 subarray appears exactly once as an adjacent pair - no window is missed or double-counted. Two such subarrays have equal sums exactly when two adjacent-pair sums repeat. A hash set detects the first repeat in one pass, and since equal sums may come from entirely different contents, only the sums matter.

## Approach

- Keep a set `vis` of sums seen so far.
- For `i` from 1 to n-1, compute `s = nums[i-1] + nums[i]`.
- If `s` is already in `vis`, return true; otherwise add it.
- Return false after the loop.

```text
vis = empty set
for i = 1 to n-1:
    s = nums[i-1] + nums[i]
    if s in vis: return true
    vis.add(s)
return false
```

Each iteration considers the unique length-2 subarray starting at `i-1`, and different iterations have different start indices, so `vis` holds exactly the sums of the subarrays examined so far. Returning true on a hit exhibits two distinct indices with equal sums. Returning false at the end means all n-1 sums are pairwise distinct, so no such pair exists. The early exit is safe because the first repeated sum is already a complete witness - the argument does not depend on which repeat is found first. Set membership is by value, which handles negative numbers and duplicates naturally.

## Complexity

- **Time:** `O(n)` - one pass with average `O(1)` set operations.
- **Space:** `O(n)` for the set.

## Edge cases

- `n = 2`: there is a single subarray, so the answer is always false.
- `[0,0,0]`: the second pair repeats sum 0, so true - even though the contents are identical, the indices differ.
- Negative values: sums can be negative, and a hash set does not care; sums can reach `2 * 10^9`, close to the 32-bit limit, so 64-bit accumulation is the safe choice.
- Equal sums from different contents (e.g. `[4,2]` and `[2,4]`): still a valid hit.
- All elements distinct and sums distinct, such as `[1,2,3,4,5]`: false.
