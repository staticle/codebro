Given an integer array `nums` of even length up to 10^5 (values up to 10^9), count the cyclic rotations - one per prefix length `0..n-1` - where the sum of the first `n/2` elements is strictly greater than the sum of the last `n/2`. Recomputing both halves for each of the `n` rotations is `O(n^2)`, around 10^10 at the limit and too slow; the halves form a fixed-size sliding window over the circular array, so the score updates in constant time per rotation.

## Approach

Let `m = n / 2`. Compute the left and right half sums of the original arrangement, count the rotation if the left is strictly greater, then rotate the window one step at a time: the element leaving the front of the left half joins the right half, and the element entering the back of the left half leaves the right half. Both movements are indexed modulo `n`.

```text
n = len(nums)
m = n / 2
l = sum(nums[0..m-1])
r = sum(nums[m..n-1])
ans = (l > r)
for i from 0 to n - 2:
    l -= nums[i]
    r += nums[i]
    l += nums[(i + m) % n]
    r -= nums[(i + m) % n]
    ans += (l > r)
return ans
```

The invariant is that after `i` iterations, `l` and `r` are the two half sums of the rotation with prefix length `p = i + 1`: the left window is exactly the circular range `[p, p + m)` mod `n`. Each step removes index `p - 1 = i`, which just fell out of the front, and adds index `(p - 1 + m) mod n = (i + m) mod n`, the element that just entered at the back. The initial state covers `p = 0` and the loop covers `p = 1..n-1`, so every one of the `n` rotations is tested exactly once, and the strict comparison excludes ties by definition.

## Complexity

- **Time:** `O(n)` - two initial half sums plus one constant-time update per rotation.
- **Space:** `O(1)` beyond the input.

## Edge cases

- Ties (`l == r`) are not good rotations; `[1, 2, 1, 2]` yields 0 because every rotation splits into equal halves.
- `n = 2`: each half is a single element, and `(i + m) % n` wraps correctly.
- Half sums reach `5 * 10^4 * 10^9 = 5 * 10^13`, so the accumulators need 64-bit integers.
- Values are guaranteed positive, but the update rule never relies on the sign.
- The untouched rotation is counted in the initial test, so no rotation is double-counted or skipped.