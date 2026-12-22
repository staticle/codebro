A subarray is valid when it contains no three distinct indices `i, j, k` with `nums[i] + nums[j] == nums[k]`. Return the longest valid subarray. With `n <= 1000` and values at most 500, an `O(n^2)` window solution is intended; brute-forcing triples per subarray would be `O(n^4)`.

## The key observation

Extend a valid window by a new element `x`. A new violating triple must involve `x`, in one of two roles: as the sum, `x = y + z` for two window elements, or as a summand, `z = x + y`, which is `z - y = x` for two window elements. So it is enough to know, for the current window, how many index pairs have each sum and each absolute difference: adding `x` is safe exactly when `cntS[x] == 0` and `cntD[x] == 0`. Validity is hereditary (a subarray of a valid one is valid), so a sliding window works: shrink from the left until the new element is safe.

## Approach

Keep counts indexed by value: `cntS[t]` for pairs summing to `t` and `cntD[t]` for pairs with absolute difference `t`, both over index pairs inside the window. For each right end `r` with value `x`, first shrink: while `cntS[x] > 0` or `cntD[x] > 0`, remove the left element `y` and decrement every pair `{y, z}` for `z` still in the window. Then add `x` by incrementing every pair `{x, y}` for `y` in the window, and update the answer with the window length. Pairs are counted by positions, so two equal values contribute a pair, correctly detecting `y + y = 2y` with distinct indices.

```text
mx = max(nums)
cntS = [0] * (2*mx + 1)
cntD = [0] * (mx + 1)
ans = 0, l = 0
for r, x in enumerate(nums):
    while cntS[x] > 0 or cntD[x] > 0:
        y = nums[l]; l += 1
        for z in nums[l..r-1]:
            cntS[y + z] -= 1
            cntD[|y - z|] -= 1
    for y in nums[l..r-1]:
        cntS[x + y] += 1
        cntD[|x - y|] += 1
    ans = max(ans, r - l + 1)
return ans
```

Invariant: `[l, r]` is valid and the counters describe exactly the index pairs inside it. Before adding `x`, a violating triple containing `x` exists if and only if `cntS[x] > 0` (x as the sum) or `cntD[x] > 0` (x as a summand, since `|z - y| = x` means one of `y, z` plus `x` equals the other). Shrinking removes pairs until neither holds, so the extended window is valid. It is also the longest valid window ending at `r`: any earlier start contains one of the invalid windows seen while shrinking, and subarrays of valid windows are valid. The maximum over `r` is the answer.

## Complexity

- **Time:** `O(n^2)` - each element enters and leaves once, and each add or remove scans the window.
- **Space:** `O(V)` for the counters, where `V` is the maximum value (arrays of size `2V + 1` and `V + 1`).

## Edge cases

- Single element: always valid, answer at least 1.
- All elements equal: `v + v != v` for `v >= 1`, so no triple ever forms and the whole array is valid.
- Two equal values followed by their double, e.g. `[1,1,2]`: the window stops at length 2.
- Difference case `[1,3,2]`: adding 2 triggers on `|3 - 1| = 2`.
- Duplicate summands need two distinct indices, which positional pair counting provides.
- Values are positive, so a difference of 0 only comes from equal values and never creates a false triple.
