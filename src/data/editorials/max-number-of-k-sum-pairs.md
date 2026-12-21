We may repeatedly remove two numbers whose sum is `k`, and want the maximum number of removals. Every removal uses up two elements, so the answer is the size of the largest matching between elements that complement each other. The naive traps are using a set, which loses duplicates, or counting each complementary pair twice (once from each side) and forgetting that a value equal to `k/2` pairs with itself.

## The key observation

After sorting, the smallest and largest remaining elements decide everything:

- If `nums[l] + nums[r] > k`, then `nums[r]` exceeds `k` when added to every remaining element (all are at least `nums[l]`), so it can never be used.
- If `nums[l] + nums[r] < k`, then `nums[l]` is too small to pair with anything (all are at most `nums[r]`), so it can never be used.
- If they sum exactly to `k`, pairing them is safe.

## Approach

Sort the array, then use two pointers `l = 0` and `r = n - 1`. While `l < r`, compute `s = nums[l] + nums[r]`. On `s == k`, count one operation and move both pointers inward. On `s > k`, decrement `r`. On `s < k`, increment `l`.

```text
sort nums
l, r, ans = 0, len(nums) - 1, 0
while l < r:
    s = nums[l] + nums[r]
    if s == k:
        ans += 1
        l += 1
        r -= 1
    elif s > k:
        r -= 1
    else:
        l += 1
return ans
```

The discard rules are airtight: the discarded element cannot pair with any remaining element, so no optimal solution uses it. The pairing rule needs an exchange argument. Suppose `nums[l] + nums[r] == k` and an optimal solution does not pair them. If `l` is unmatched, pair it with `r` (or replace `r`'s partner); the count cannot drop. If `l` is matched to `r' != r` and `r` to `l' != l`, then `nums[l] + nums[r'] = k = nums[l'] + nums[r]`. Since `nums[l] <= nums[l']` and `nums[r'] <= nums[r]`, both inequalities must be equalities, so swapping partners to `(l, r)` and `(l', r')` keeps both sums equal to `k` and preserves the count. Hence some optimal solution contains `(l, r)`, and the greedy is optimal.

## Complexity

- **Time:** `O(n log n)` - dominated by the sort; the two-pointer scan is `O(n)`.
- **Space:** `O(1)` auxiliary (the sort is in place).

## Edge cases

- `2 * x == k`: two equal middle elements pair with each other, handled by the normal `s == k` branch.
- All elements equal and `2 * x == k`: `n // 2` operations.
- No complementary pair: pointers sweep and return 0.
- `n == 1`: loop never runs, returns 0.
- Duplicates: they remain in the sorted array and are consumed one at a time.
