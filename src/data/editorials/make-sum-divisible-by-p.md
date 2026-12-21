We must delete one subarray - possibly empty, but not the whole array - so that what remains is divisible by `p`, choosing the deletion of minimum length. With $n \le 10^5$ and `p` up to $10^9$, comparing all $O(n^2)$ subarrays against prefix sums is far too slow.

The naive trap is to check every subarray sum. The reference turns the condition into a congruence: the total remainder is $k = S \bmod p$, so a deleted subarray with sum $r$ leaves $(S - r) \bmod p = 0$ exactly when $r \equiv k \pmod p$. Prefix remainders then make every subarray remainder a difference of two stored values.

## Approach

- Compute `k = sum(nums) % p`; if it is 0 the array is already valid, return 0.
- Keep a map `last` from prefix remainder to the most recent index where it occurred, seeded with `{0: -1}` (the empty prefix).
- Sweep `i` from 0, maintaining `cur`, the remainder of `nums[0..i]`.
- The subarray ending at `i` must have remainder `k`, i.e. start after a prefix with remainder `target = (cur - k + p) % p`.
- If `target` is in `last` at index `j`, the subarray `nums[j+1..i]` has the required remainder and length `i - j`; update the best length.
- Store `last[cur] = i`.
- If the best length is still `n`, every candidate was the whole array (or none existed): return -1.

```text
k = sum(nums) mod p
if k == 0: return 0
last = {0: -1}
cur = 0
ans = len(nums)
for i, x in enumerate(nums):
    cur = (cur + x) mod p
    target = (cur - k + p) mod p
    if target in last:
        ans = min(ans, i - last[target])
    last[cur] = i
return -1 if ans == len(nums) else ans
```

Every subarray `(j, i]` has remainder $(cur_i - cur_j) \bmod p$, so it qualifies exactly when `cur_j == target`, and the map lookup finds such a `j`. Keeping the most recent occurrence is optimal on purpose: for a fixed right end `i`, the length `i - j` is smallest for the largest such `j`, and a later `j` is never worse for any future `i`, so overwriting `last[cur]` loses nothing. The sweep examines every right end, and `ans` is the minimum length over all qualifying subarrays. The whole array is the only candidate of length `n`, and it is forbidden, which is why `ans == n` maps to -1.

## Complexity

- **Time:** $O(n)$ - one pass with constant-time hash lookups.
- **Space:** $O(\min(n, p))$ for the map of at most `n` remainders.

## Edge cases

- Already divisible (`k == 0`): returns 0, the empty deletion.
- No proper subarray has the needed remainder: -1.
- `p = 1`: everything is divisible, returns 0.
- Large `nums[i]`: reduce modulo `p` immediately to avoid overflow.
- A single element equal to `k`: the whole array would be needed, so -1 unless it is 0.
