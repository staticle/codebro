Count the index triplets whose three values can be the side lengths of a triangle. The triangle inequality says every pair of sides must sum to more than the third, but once the array is sorted and a triplet is written `a <= b <= c`, only `a + b > c` needs checking: the other two inequalities follow because `c` is the largest side. With `n <= 1000`, enumerating triplets is `O(n^3)` - a billion checks at the limit - so the constraint that matters is the pair structure: for each of the `O(n^2)` pairs of smaller sides, the valid third sides form a contiguous suffix of the sorted array, and its length can be found with one binary search. The naive traps are checking all three inequalities, forgetting that zero is a valid value but not a valid side, and off-by-one errors around the strict inequality.

## Approach

Sort the array ascending, then fix the two smaller sides by index:

- For each `i` from `0` to `n - 3` and each `j` from `i + 1` to `n - 2`, compute `sum = nums[i] + nums[j]`.
- Binary search for the first index at or after `j + 1` whose value is `>= sum`; call it `k`. Then `k - 1` is the last index with a value strictly below `sum`.
- Every index in `j + 1 .. k - 1` pairs with `i` and `j` to form a triangle, so add `k - j - 1` to the answer.

```text
sort(nums)
ans = 0
for i in 0 .. n-3:
    for j in i+1 .. n-2:
        sum = nums[i] + nums[j]
        k = lower_bound(nums, sum, from = j + 1)   # first index with value >= sum
        ans += k - (j + 1)
return ans
```

The reference writes the same count as `k - j` after setting `k = lower_bound(...) - 1`, i.e. the last strictly smaller index. Restricting the search to start at `j + 1` matters: the third side must have a larger index than both chosen sides, and the contribution is never negative.

For a fixed pair, sorted order means values before `k` are all `< sum` and values from `k` on are all `>= sum`. Every index in between gives `nums[i] + nums[j] > nums[r]` and, with `r > j`, also `nums[r] >= nums[j] >= nums[i]`, so the triangle inequality holds; no index at or after `k` does. Each valid triplet has a unique pair of smallest indices, so it is counted exactly once - and for any valid triplet with sorted indices `p < q < r`, the pass over `(p, q)` finds `r < k`, so nothing is missed.

## Complexity

- **Time:** `O(n^2 log n)` - `O(n^2)` pairs, each with one binary search over the remaining suffix; the sort is `O(n log n)`.
- **Space:** `O(1)` beyond the input array itself (the sort is in place in the reference).

## Edge cases

- Fewer than three values: the loops never run, returns `0`.
- Zeros: `[0, 0, 0]` returns `0`, and `[0, 1, 1]` returns `0`, because `0 + 1 > 1` is false - the inequality is strict.
- Duplicate values: triplets are counted by index, not by value, so `[2, 2, 3, 4]` returns `3`.
- All equal, e.g. `[2, 2, 2]`: exactly one triplet, returns `1`.
- Large values near the maximum: `nums[i] + nums[j]` stays far below overflow in any 64-bit type.
- Already sorted or reverse sorted input: the sort normalizes both.
