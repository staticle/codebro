Count subarrays whose greatest common divisor is exactly `k`, with $n \le 1000$. The quadratic enumeration is acceptable at this size, and the reference takes it: for each left end, extend the right end while maintaining the running gcd. The traps are conflating "gcd is a multiple of `k`" with "gcd equals `k`" - divisibility is necessary but not sufficient - and building a sparse table for range gcd when the array is small.

## Approach

```text
ans = 0
for i = 0 .. n-1:
    g = 0
    for j = i .. n-1:
        g = gcd(g, nums[j])
        if g == k: ans += 1
return ans
```

`gcd(0, x) = x`, so the first iteration of the inner loop sets `g = nums[i]`.

The invariant is that `g` equals `gcd(nums[i..j])` after the inner loop processes `j`. It holds for the empty range because `0` is the identity for gcd, and each step replaces `g` by `gcd(g, nums[j])`, which extends the range by one element. Every subarray is determined by its unique pair `(i, j)`, so the two loops visit each exactly once, and the counter increments exactly when that subarray's gcd is `k`.

## Complexity

- **Time:** $O(n^2 \log V)$ - at most $n(n+1)/2 \approx 5 \times 10^5$ gcd computations, each $O(\log V)$.
- **Space:** $O(1)$ auxiliary.

## Edge cases

- `nums = [4], k = 7`: returns 0.
- An element not divisible by `k` kills every subarray containing it, so the count is 0 when no element is divisible.
- The running gcd only decreases: once it drops below `k` it can never return to `k`, though the reference keeps scanning - harmless.
- All elements equal to `k`: every subarray counts, $n(n+1)/2$.
- `k` appears inside larger subarrays whose gcd drops lower - those are not counted, which is the point.
- Duplicates and single-element subarrays behave like any other pair.
