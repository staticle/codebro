A pair of indices $(i, j)$ with $i < j$ is bad when $j - i \ne nums[j] - nums[i]$. With $n$ up to $10^5$, checking every pair is $O(n^2)$ - about $5 \cdot 10^9$ pairs at the limit - so the naive double loop is the trap. The useful move is to count the complement: pairs that are *not* bad are much easier to recognize.

## The key observation

Rewrite the good-pair condition: $j - i = nums[j] - nums[i]$ exactly when $nums[i] - i = nums[j] - j$, or equivalently $i - nums[i] = j - nums[j]$. So two indices form a good pair iff they share the same key $i - nums[i]$. Then $bad = total - good$, and both can be accumulated in one pass.

## Approach

The reference scans left to right and keeps `cnt[key]`, the number of earlier indices with that key. For index `i` there are exactly `i` earlier indices (0-indexed), of which `cnt[i - nums[i]]` form good pairs with it; the rest are bad. So it adds `i - cnt[...]` to the answer and then increments the counter for the current key.

```text
cnt = empty map
ans = 0
for i, x in enumerate(nums):
    key = i - x
    ans += i - cnt[key]
    cnt[key] += 1
return ans
```

Before iteration `i`, `cnt[k]` equals the number of indices `j < i` with `j - nums[j] = k`. For a fixed `j`, the pair `(j, i)` is good iff `i - nums[i] = j - nums[j]`, so exactly `cnt[i - nums[i]]` of the `i` earlier indices are good and the remaining `i - cnt[...]` are bad. Every bad pair has a unique right endpoint, so summing over `i` counts each pair exactly once.

## Complexity

- **Time:** $O(n)$ expected - one pass with constant-time hash lookups.
- **Space:** $O(n)$ for the counter.

## Edge cases

- An array where every pair is good, like `[1,2,3,4,5]`, returns `0`.
- An array with no good pairs returns $n(n-1)/2$, which needs 64-bit arithmetic for large $n$ (about $5 \cdot 10^9$).
- Duplicate values are fine: equal elements at different indices have different keys and are not automatically good.
- `n = 1` returns `0`.
- Keys `i - nums[i]` can be negative; a hash map handles them without offsetting.
