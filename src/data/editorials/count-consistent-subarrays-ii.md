The definition is the same as the easy version - the AND of the subarray equals its minimum - but now `n` is up to $2\cdot10^5$, so the $O(n^2)$ extension is out. We need a linear-time count, and that comes from a sharper characterization of when the two quantities can be equal.

## The key observation

The AND of a subarray is at most every element, hence at most its minimum. So `AND == min` is equivalent to having an element `m` in the subarray such that every element covers `m`, meaning `a & m == m` for every `a` in the subarray. If all elements cover `m`, the AND also contains every bit of `m`, so `AND >= m`, while `min <= m`; both force equality. Conversely, when `AND == min`, the minimum itself is covered by every element.

To count each consistent subarray once, assign it to the rightmost occurrence of its minimum. For position `i`, let `L` be the nearest index to the left whose value does not cover `nums[i]`, and `R` the nearest index to the right that either equals `nums[i]` or does not cover it. Then the subarrays owned by `i` are exactly `l` in `(L, i]` and `r` in `[i, R)`, giving `(i - L) * (R - i)`.

The equal-value barrier on the right enforces the rightmost minimum; on the left, equal values may be crossed because they do not make `i` any less rightmost.

## Approach

Compute `L` with a monotonic stack: pop while the top covers `x`, since a covering element can never be a barrier for `x` or for anything `x` covers, then the new top is `L`. Scan from the right for `R`, popping while the top covers `x` but keeping equal values as barriers.

```text
left = [-1] * n; stk = []
for i, x in enumerate(nums):
    while stk and nums[stk[-1]] & x == x: stk.pop()
    if stk: left[i] = stk[-1]
    stk.append(i)

stk = []; ans = 0
for i from n-1 down to 0:
    x = nums[i]
    while stk and nums[stk[-1]] != x and nums[stk[-1]] & x == x: stk.pop()
    right = stk[-1] if stk else n
    stk.append(i)
    ans += (i - left[i]) * (right - i)
return ans
```

Inside `(L, R)` every element covers `nums[i]` and, to the right of `i`, none equals it, so `i` is the rightmost minimum and the subarray is consistent. Conversely a consistent subarray's rightmost minimum satisfies both bounds. The stacks return exactly the nearest barriers because popped elements are always dominated by something closer.

## Complexity

- **Time:** `O(n)` - each index is pushed and popped at most once per pass.
- **Space:** `O(n)` for the stacks and the `left` array.

## Edge cases

- All elements equal: every subarray is consistent, and the answer is `n(n+1)/2`.
- A single element: one subarray.
- Zeros: `0` is covered by everything, so any subarray containing a zero has AND 0 and minimum 0 - it is consistent.
- Duplicates: the right stack keeps equal values, so each subarray is assigned to its rightmost minimum.
- Non-covering neighbors: `L` or `R` becomes the boundary, shrinking the count correctly.
