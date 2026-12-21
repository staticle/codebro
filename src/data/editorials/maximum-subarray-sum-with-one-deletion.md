We are given an array of up to `10^5` integers and may pick any non-empty contiguous subarray, optionally deleting at most one element from it - but at least one element must remain. Maximize the sum. The naive traps are enumerating subarrays and deletions (`O(n^3)`, or `O(n^2)` with prefix sums) and a DP that lets the deletion swallow the whole subarray, returning 0 for an all-negative array instead of the required largest single element.

## Approach

Two Kadane passes. `left[i]` is the best sum of a non-empty subarray ending exactly at `i`: carry a running sum `s`, resetting it to 0 when it turns negative, then add `arr[i]`. `right[i]` is the mirror image, the best sum of a subarray starting at `i`, computed by scanning from the right end. Taking `max(left)` covers solutions with no deletion - it is exactly the maximum subarray sum. To cover deleting one element, note the deleted element can be assumed interior: deleting an endpoint just leaves a shorter subarray already covered. For each `i` from 1 to n-2 the best remaining segment is `left[i-1] + right[i+1]`, a suffix ending just before `i` glued to a prefix starting just after it. Both parts are non-empty, so the result is never empty.

```text
s = 0
for i = 0 to n - 1:
    s = max(s, 0) + arr[i]
    left[i] = s
s = 0
for i = n - 1 down to 0:
    s = max(s, 0) + arr[i]
    right[i] = s
ans = max(left)
for i = 1 to n - 2:
    ans = max(ans, left[i - 1] + right[i + 1])
return ans
```

Consider an optimal solution. If it deletes nothing, Kadane's theorem says `max(left)` is optimal. If it deletes the element at `i` and keeps elements on both sides, the survivors are `arr[a..i-1]` plus `arr[i+1..b]`, whose sum is at most `left[i-1] + right[i+1]`, and that bound is attainable by taking the subarrays achieving each term and deleting `arr[i]`. If it deletes `i` but keeps only one side, the survivor is a plain subarray, already covered by `max(left)`. Maximizing over all interior `i` together with `max(left)` therefore equals the optimum, and non-emptiness holds because `left` and `right` are non-empty by construction.

## Complexity

- **Time:** `O(n)` - two linear passes plus one loop over the interior.
- **Space:** `O(n)` for the two arrays. A two-state DP over "deleted / not deleted" would reduce this to `O(1)`, but the reference keeps the prefix and suffix tables.

## Edge cases

- `n = 1`: the interior loop is skipped and `max(left) = arr[0]` is returned.
- All negative values: the deletion never creates an empty subarray, so the answer is the largest single element (`[-1,-1,-1,-1]` gives `-1`).
- `n = 2`: no interior index exists; the answer is the better of the two elements or their sum.
- Deleting a positive element is never forced - the candidate is only taken when it improves the maximum.
- Zeros are harmless: `s = max(s, 0)` keeps a zero-sum prefix rather than dropping it.
