An element is valid if it is strictly greater than every element to its left or strictly greater than every element to its right; the first and last elements are always valid. Return the valid elements in order. With $n \le 100$ a double loop would pass, but the reference solution runs in linear time with running maxima, and that form makes the strictness easy to state precisely.

## The key observation

"Greater than everything to the left" and "greater than everything to the right" are conditions about the maximum of each side. A left-to-right sweep can carry the strict prefix maximum as a running value, and a right-to-left sweep can precompute suffix maxima. The subtlety is index alignment: the left condition must compare against the maximum of `nums[0..i-1]` (excluding `i`), and the right condition against the maximum of `nums[i+1..n-1]`, because "strictly greater" excludes the element itself and equal neighbors never validate anything.

## Approach

- Precompute `right[i] = max(nums[i..n-1])` by scanning from the end.
- Sweep forward keeping `left`, the strict prefix maximum of elements seen so far (updated after the check, so it excludes the current element).
- `nums[i]` is valid when `left` is still `0`-comparable (i.e. it is index 0, or `x > left`), or `i` is the last index, or `x > right[i + 1]`.

```text
right[i] = max(nums[i..n-1])          # suffix maxima, right to left
left = 0
ans = []
for i, x in enumerate(nums):
    if x > left or i == n - 1 or x > right[i + 1]:
        ans.append(x)
    left = max(left, x)
return ans
```

The invariant is that at index `i`, `left` equals the maximum of the elements strictly before `i` (and `0` before the first element, which is safe since values are at least 1), and `right[i + 1]` equals the maximum of the elements strictly after `i`. So `x > left` tests exactly "strictly greater than every element to the left", `x > right[i + 1]` exactly "strictly greater than every element to the right", and the `i == n - 1` clause covers the always-valid last element. The first element passes vacuously because `left = 0 < x`. Updating `left` after the check keeps it a strict prefix maximum, which is what makes equal elements like `[5, 5, 5, 5]` contribute only their endpoints.

## Complexity

- **Time:** $O(n)$ - one suffix pass plus one forward sweep.
- **Space:** $O(n)$ for the suffix array and answer.

## Edge cases

- Single element: valid by the always-valid rule, answer `[x]`.
- All equal: only the first and last survive; middle elements fail both strict tests.
- Strictly increasing or decreasing: every element passes one side, all are kept.
- Plateaus inside: `[1, 2, 2, 1]`-style runs - middle equals do not count as greater.
- Values as small as 1: the `left = 0` sentinel never falsely validates.