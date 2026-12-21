The factor score of an array is the product of its LCM and GCD, and we may remove at most one element to maximize it. With $n \le 100$ and values at most 30, even recomputing both aggregates for every removal is fast enough, but the clean solution reuses the work. The real traps are correctness ones: forgetting that removing nothing is allowed, missing the empty-array rule when $n = 1$, and letting the LCM overflow a 32-bit integer.

## The key observation

GCD and LCM are associative and commutative, so after removing index `i` the array splits into the prefix `nums[0..i)` and the suffix `nums(i..n)`, and the aggregates are `gcd(prefix, suffix)` and `lcm(prefix, suffix)`. With $0$ the identity of GCD and $1$ the identity of LCM, suffix arrays computed right to left plus a running prefix give every removal in one sweep.

## Approach

Build `suf_gcd[n] = 0` and `suf_lcm[n] = 1`, then fill backwards: `suf_gcd[i] = gcd(suf_gcd[i+1], nums[i])` and `suf_lcm[i] = lcm(suf_lcm[i+1], nums[i])`. Start `ans` at the no-removal score `suf_gcd[0] * suf_lcm[0]`. Sweep forward with `pre_gcd = 0` and `pre_lcm = 1`; for each `i`, score the array without `i` as `gcd(pre_gcd, suf_gcd[i+1]) * lcm(pre_lcm, suf_lcm[i+1])`, then fold `nums[i]` into the prefix.

```text
suf_gcd[n] = 0
suf_lcm[n] = 1
for i from n-1 down to 0:
    suf_gcd[i] = gcd(suf_gcd[i+1], nums[i])
    suf_lcm[i] = lcm(suf_lcm[i+1], nums[i])

ans = suf_gcd[0] * suf_lcm[0]
pre_gcd = 0
pre_lcm = 1
for i in 0..n-1:
    ans = max(ans, gcd(pre_gcd, suf_gcd[i+1]) * lcm(pre_lcm, suf_lcm[i+1]))
    pre_gcd = gcd(pre_gcd, nums[i])
    pre_lcm = lcm(pre_lcm, nums[i])
return ans
```

Before iteration `i`, `pre_gcd` and `pre_lcm` are the aggregates of `nums[0..i)`, while `suf_gcd[i+1]` and `suf_lcm[i+1]` are those of `nums(i..n)`, so the candidate is exactly the factor score after removing `i`. The maximum over all `i`, together with the untouched score, covers every choice of "at most one". For `n = 1` the removal candidate is `gcd(0,0) * lcm(1,1) = 0`, matching the empty-array score.

## Complexity

- **Time:** `O(n log V)` - each prefix and suffix step is one GCD and one LCM over values bounded by `V`.
- **Space:** `O(n)` for the suffix arrays.

## Edge cases

- `n = 1`: the answer is the element's own square, since removing it scores 0.
- Removing nothing can be optimal: `[1,2,3,4,5]` scores `1 * 60 = 60`.
- Removing one element can be optimal: `[2,4,8,16]` scores `2 * 16 = 32` untouched but `4 * 16 = 64` after removing the `2`.
- Duplicate values are harmless: the aggregates ignore multiplicity.
- The LCM of up to 100 values each at most 30 fits easily in 64 bits but not necessarily in 32; use a wide integer type.
