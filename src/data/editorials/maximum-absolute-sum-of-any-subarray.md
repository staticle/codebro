Maximize $|\text{sum}|$ over all subarrays, the empty one included. The absolute value splits the question in two: the largest positive subarray sum and the most negative one, with the answer being the larger magnitude. With `n` up to `10^5`, `O(n^2)` enumeration is too slow. The naive trap is running only the classic maximum-subarray Kadane: for `[2,-5,1,-4,3,-2]` the maximum sum is `3`, but the answer is `8`, produced by the negative subarray `[-5,1,-4]`.

## Approach

Keep two Kadane values ending at the current index:

- `f` - the maximum sum of a subarray ending here: `f = max(f, 0) + x`.
- `g` - the minimum sum of a subarray ending here: `g = min(g, 0) + x`.

Then `ans = max(ans, f, abs(g))`. The `0` reset in both transitions is what admits the empty subarray and guarantees `ans >= 0`. Since `g <= 0`, `abs(g) = -g`, so no separate state for the negated sums is needed.

```text
f = 0
g = 0
ans = 0
for x in nums:
    f = max(f, 0) + x
    g = min(g, 0) + x
    ans = max(ans, f, abs(g))
return ans
```

Every subarray sum $s$ satisfies $|s| = \max(s, -s)$. Kadane's argument shows that the largest `f` over the pass is the maximum subarray sum and the smallest `g` is the minimum subarray sum: a subarray ending at an index is either the single element or a subarray ending at the previous index extended by it, and extending helps exactly when the previous sum has the right sign. Taking the maximum of `f` and `-g` therefore covers both signs. The empty subarray has sum `0` and is always available, so the result is never negative.

## Complexity

- **Time:** $O(n)$ - one pass with constant work per element.
- **Space:** $O(1)$ - two running values.

## Edge cases

- All zeros: both states stay `0`, answer `0`.
- All negative: the minimum subarray is the whole array, so the answer is the total absolute value.
- All positive: the answer is the array sum, since the maximum subarray is everything.
- Single element: the answer is `abs(x)`.
- Mixed signs: the best subarray may be purely negative or purely positive, and both are tracked.
