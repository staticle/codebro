A subarray is product equivalent when its product equals its LCM times its GCD. The array is positive, has at most 100 elements, and every element is at most 10 - small bounds, but they hide two traps. Recomputing product, GCD and LCM for each of the `O(n^2)` subarrays gives `O(n^3)` work and, in fixed-width languages, an unbounded product that overflows before the comparison ever happens. The reference solution instead grows each subarray one element at a time, maintaining all three quantities incrementally, and prunes with a global upper bound so the product never gets out of hand.

## Approach

For every start `i`, extend the end `j` and keep running values:

- `p *= nums[j]`
- `g = gcd(g, nums[j])`, starting from `g = 0` (the identity for GCD)
- `l = lcm(l, nums[j])`, starting from `l = 1` (the identity for LCM)

After each extension, check `p == g * l` and record the length `j - i + 1` if it matches and is longer than the best so far.

The pruning needs one bound. Let `L` be the LCM of the whole array and `M` its maximum element. Any subarray has LCM dividing `L`, so its LCM is at most `L`, and its GCD is at most `M`. A product-equivalent subarray therefore satisfies `p = g * l <= M * L`. Compute `maxP = M * L` once, and stop extending a start as soon as `p > maxP`: since every element is at least 1, all longer subarrays have a product at least as large, so none of them can ever satisfy the equality.

```text
M = max(nums)
L = lcm of all nums
maxP = M * L
ans = 0

for i in 0 .. n-1:
    p = 1; g = 0; l = 1
    for j in i .. n-1:
        p *= nums[j]
        g = gcd(g, nums[j])
        l = lcm(l, nums[j])
        if p == g * l:
            ans = max(ans, j - i + 1)
        if p > maxP:
            break
return ans
```

For a fixed `i`, `p`, `g` and `l` after the iteration for `j` are exactly the product, GCD and LCM of `nums[i..j]`, by induction from the identities. Hence every equality is detected with the correct length. The break is safe because any product-equivalent subarray starting at `i` and ending after `j` would have product `>= p > maxP >= g' * l'` for its own GCD and LCM, contradicting equivalence. Since the outer loop covers every start, and no valid subarray is skipped, `ans` is the maximum length. Note that any two-element subarray is automatically equivalent, because `a * b = lcm(a, b) * gcd(a, b)`.

## Complexity

- **Time:** `O(n^2)` worst case, `O(1)` work per extension, with the product bound cutting most extensions early.
- **Space:** `O(1)` beyond the input.

## Edge cases

- All ones: product, LCM and GCD are all 1, so the whole array qualifies and the answer is `n`.
- Long runs of ones: they never change `p`, `g` or `l`, so they extend an equivalent subarray for free.
- Two equal elements, e.g. `[2, 2]`: `4 == 2 * 2`.
- Single elements qualify only when the value is 1, but length 2 always qualifies, so the answer is never 0 for `n >= 2`.
- Elements up to 10 keep `maxP <= 25200`, so even 32-bit arithmetic is comfortable in practice; C uses `long long` for the intermediates.
