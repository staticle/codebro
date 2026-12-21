Repeat `arr` `k` times and find the maximum sum of a contiguous subarray, where the empty subarray is allowed and scores 0; return it modulo `10^9 + 7`. With `n, k <= 10^5`, the repeated array can have `10^10` elements, so materializing it - or even running Kadane over a growing prefix - is the naive trap. Taking the modulus during comparisons is another trap: the true maximum must be chosen before reducing.

## The key observation

Only a few shapes matter. A subarray lies inside one copy, spans two adjacent copies (a suffix plus a prefix), or spans three or more (a suffix, some whole copies, a prefix). Whole middle copies add `S`, the sum of one copy, so they help only when `S > 0`; otherwise the best spanning subarray uses just the two boundary copies.

## Approach

One pass over `arr` tracks the running sum `s`, the maximum prefix `mxPre` and minimum prefix `miPre` (both allowing the empty prefix), and Kadane's maximum subarray `mxSub = max(s - miPre)`. After the pass `S = s` and the maximum suffix is `mxSuf = S - miPre`. For `k = 1` the answer is `mxSub`. Otherwise the best two-copy span is `mxPre + mxSuf`; if `S > 0`, add `(k - 2)` whole copies to get `(k - 2) * S + mxPre + mxSuf`. Take the largest candidate and reduce modulo `10^9 + 7` at the very end.

```text
s = mxPre = miPre = mxSub = 0
for x in arr:
    s += x
    mxPre = max(mxPre, s)
    miPre = min(miPre, s)
    mxSub = max(mxSub, s - miPre)
if k == 1:
    return mxSub % MOD
mxSuf = s - miPre
ans = max(mxSub, mxPre + mxSuf)
if s > 0:
    ans = max(ans, (k - 2) * s + mxPre + mxSuf)
return ans % MOD
```

Classify any subarray by the copies it touches. Inside one copy its sum is at most `mxSub`. Otherwise its sum is `suffix + q * S + prefix` with `0 <= q <= k - 2` whole copies between the boundary pieces, `suffix <= mxSuf` and `prefix <= mxPre`. If `S <= 0` this is at most `mxSuf + mxPre`; if `S > 0` it is at most `(k - 2) * S + mxSuf + mxPre`. Each bound is attained - a maximal suffix of one copy, a maximal prefix of another, and whole copies in between are contiguous - so the maximum of the candidates is exact. Prefix and suffix maxima include the empty option, so shorter spans are subsumed.

## Complexity

- **Time:** `O(n)` - a single pass, then constant work.
- **Space:** `O(1)` - a handful of running values.

## Edge cases

- All negative values: the empty subarray wins, returning 0.
- `k = 1`: only the within-copy case exists.
- `S = 0`: extra copies add nothing, the two-copy answer stands.
- `k = 2`: `(k - 2) * S` is zero, same as the two-copy case.
- Large answers: keep the running total in 64-bit before the modulo (the Java reference uses `long`).
