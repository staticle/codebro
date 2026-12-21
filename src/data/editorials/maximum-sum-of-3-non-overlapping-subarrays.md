Choose three non-overlapping subarrays of length `k` from `nums`, maximize their total sum, and return their starting indices. If several triples tie, return the lexicographically smallest. With $n \le 2 \cdot 10^4$, enumerating triples is cubic, and even a correct DP needs care with the tie-break. All values are positive, which simplifies initialization.

## Approach

Slide three length-`k` windows at once and keep the best partial choices as they go:

- At step `i`, `s1`, `s2`, `s3` are the sums of windows starting at `i-3k+1`, `i-2k+1`, `i-k+1` - three consecutive, hence non-overlapping, windows.
- `mx1` is the best `s1` seen and `idx1` its start; `mx12` is the best `mx1 + s2` and `idx12` the pair; `best` is the best `mx12 + s3` and `ans` the triple.
- Update with strict `>` so ties keep the earlier indices.
- After each step, subtract the elements leaving each window so all three slide right by one.

```text
s1 = s2 = s3 = 0; best = 0
mx1 = mx12 = 0; idx1 = 0; idx12 = none; ans = []
for i in 2k .. n-1:
    s1 += nums[i-2k]; s2 += nums[i-k]; s3 += nums[i]
    if i >= 3k-1:
        if s1 > mx1: mx1 = s1; idx1 = i-3k+1
        if mx1 + s2 > mx12: mx12 = mx1 + s2; idx12 = (idx1, i-2k+1)
        if mx12 + s3 > best: best = mx12 + s3; ans = (idx12[0], idx12[1], i-k+1)
        s1 -= nums[i-3k+1]; s2 -= nums[i-2k+1]; s3 -= nums[i-k+1]
return ans
```

At every step `mx1` is the maximum first window ending before the second window begins, `mx12` the maximum pair ending before the third begins, and `best` the maximum triple seen. Each is built from an already-optimal prefix, so by induction `best` is the global maximum. The strict comparisons keep the earliest index whenever sums tie: `mx1`'s index never decreases, so on a tie the earlier pair also has the smaller first index, and similarly for triples - exactly lexicographic order.

## Complexity

- **Time:** `O(n)` - one pass, constant work per index.
- **Space:** `O(1)` extra beyond the answer.

## Edge cases

- `n = 3k`: only `[0, k, 2k]` fits.
- `k = 1`: three distinct indices (adjacent allowed) with tie-breaking.
- All values equal: returns `[0, k, 2k]`, the smallest indices.
- Ties are common because the total sum, not the individual windows, is optimized.
- Positive values make `best = 0` a safe initial bound.
- Overlap is impossible by construction: the windows are consecutive blocks of length `k`.
