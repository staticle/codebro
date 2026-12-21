The delayed count of index `i` counts indices `j` with `i + k < j <= n - 1` where `nums[j]` equals `nums[i]` - matches in the zone strictly past `i + k`. The naive trap is scanning that zone per index: $O(n \cdot k)$, which at the constraint limit ($n$ up to $10^5$) is about $10^{10}$ operations.

## Approach

Sweep `i` from right to left while maintaining a hash counter of the values seen in the qualifying zone. The reference loops `i` from `n - k - 2` down to `0`; each iteration first inserts `nums[i + k + 1]` into the counter, then reads `ans[i] = cnt[nums[i]]`. The insertion extends the counter's window by exactly one index per step, so both the update and the read are $O(1)$.

```text
n = len(nums); cnt = empty map; ans = [0] * n
for i from n - k - 2 down to 0:
    cnt[nums[i + k + 1]] += 1
    ans[i] = cnt[nums[i]]
return ans
```

The invariant is that just before reading `ans[i]`, the counter holds exactly the values at indices `i + k + 1 .. n - 1`, so `cnt[nums[i]]` is precisely the number of `j` with `i + k < j <= n - 1` and `nums[j] = nums[i]`. Base case: the first iteration is `i = n - k - 2`, the largest index with a non-empty qualifying range, and its insertion adds index `n - 1`, the only qualifying index for that `i`. Each later iteration decrements `i` by one and inserts index `i + k + 1`, which extends the range by exactly the new qualifying index. Indices below `n - k - 1` have empty qualifying ranges and keep their initial 0, matching the definition.

## Complexity

- **Time:** $O(n)$ expected with the hash map.
- **Space:** $O(n)$ worst case for the counter, plus the output array.

## Edge cases

- `k = n - 1`: the loop start is negative, so every answer is 0.
- `k = 0`: the counter accumulates everything to the right, and `ans[i]` counts equal values strictly right of `i`.
- All elements equal: `ans[i] = n - 1 - i - k` when that is positive, else 0.
- Values are bounded by $10^5$, so a fixed array counter works too; the reference uses a map.
- `n = 1`: the answer is `[0]` for any `k`.
