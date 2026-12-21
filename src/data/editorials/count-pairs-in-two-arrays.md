Given two arrays of length $n$, count index pairs $i < j$ with `nums1[i] + nums1[j] > nums2[i] + nums2[j]`. With $n$ up to $10^5$ there are about $5 \cdot 10^9$ pairs, so checking all of them is hopeless; the comparison has to be restructured.

The naive trap is to double-loop, and a second trap is to sort each array independently - the condition couples the two arrays at the same index, so separate sorts destroy the pairing. What survives the pairing is the difference.

## The key observation

Move both sides to one side: the inequality is equivalent to $(nums1[i] - nums2[i]) + (nums1[j] - nums2[j]) > 0$. Define $d[k] = nums1[k] - nums2[k]$. The question becomes: count pairs $i < j$ with $d[i] + d[j] > 0$. This depends only on the values of $d$, and the condition is symmetric in $i$ and $j$, so sorting $d$ loses nothing: the number of valid index pairs equals the number of unordered value pairs whose sum is positive.

## Approach

Sort $d$. Use two pointers, one at each end:

1. Keep `l = 0` and `r = n - 1`, with `ans = 0`.
2. While `l < r` and `d[l] + d[r] <= 0`, advance `l` - those small elements cannot pair with `d[r]`.
3. Now every index from `l` to `r - 1` pairs with `r` (their values are at least `d[l]`), so add `r - l` to the answer.
4. Decrement `r` and repeat while `l < r`.

```text
d = [a - b for a, b in zip(nums1, nums2)]
sort(d)
l, r, ans = 0, n - 1, 0
while l < r:
    while l < r and d[l] + d[r] <= 0:
        l += 1
    ans += r - l
    r -= 1
return ans
```

For a fixed `r`, sortedness means that once `d[l] + d[r] > 0`, every $k$ with $l \le k < r$ also satisfies $d[k] + d[r] > 0$; and every $k < l$ was excluded earlier because even with a partner at least as large as the current `d[r]` it cannot be positive. So the added `r - l` is exactly the number of valid pairs whose larger sorted position is `r`, and each pair is counted once as `r` sweeps down. The pointer `l` never needs to move back, because as `r` decreases, `d[r]` can only get smaller, so an element already excluded stays excluded.

Note the strict inequality: the inner loop advances while the sum is `<= 0`, so zero-sum pairs are not counted.

## Complexity

- **Time:** $O(n \log n)$ - dominated by sorting; the two-pointer sweep is $O(n)$ since `l` only increases and `r` only decreases.
- **Space:** $O(n)$ for the difference array (the sort is in place).

## Edge cases

- `n = 1`: no pairs, the loop never runs, answer 0.
- All differences equal: either every pair counts (positive) or none does (non-positive).
- All differences zero: every sum is 0, answer 0 because of the strict inequality.
- A mix of negative and positive differences: the pointer advances until the first element large enough to pair with `r`.
- The answer can be about $n^2/2 \approx 5 \cdot 10^9$, which exceeds a 32-bit integer - use a wide type.
